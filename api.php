<?php
declare(strict_types=1);

date_default_timezone_set('America/Cuiaba');

$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443);

session_name('ARES_CRM_SESS');
session_set_cookie_params([
    'lifetime' => 60 * 60 * 24 * 14,
    'path' => '/',
    'httponly' => true,
    'samesite' => 'Lax',
    'secure' => $isHttps,
]);
session_start();

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');

const ADMINS_FILE = __DIR__ . '/data/admins.json';
const CRM_FILE = __DIR__ . '/data/crm.json';

function json_response(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    exit;
}

function read_json_file(string $path, array $fallback = []): array {
    if (!file_exists($path)) {
        return $fallback;
    }
    $raw = file_get_contents($path);
    if ($raw === false) {
        return $fallback;
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : $fallback;
}

function write_json_file(string $path, array $data): bool {
    $dir = dirname($path);
    if (!is_dir($dir)) {
        mkdir($dir, 0755, true);
    }
    $encoded = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($encoded === false) {
        return false;
    }
    return file_put_contents($path, $encoded . "\n", LOCK_EX) !== false;
}

function get_json_input(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function normalize_phone(string $raw): string {
    $digits = preg_replace('/\D+/', '', $raw);
    if ($digits === null) {
        return '';
    }
    if (strlen($digits) >= 12 && strpos($digits, '55') === 0) {
        $digits = substr($digits, 2);
    }
    return $digits;
}

function verify_admin_password(string $plain, array &$admin): bool {
    $hash = (string)($admin['password_hash'] ?? '');
    if ($hash === '') {
        return false;
    }
    if (strpos($hash, 'sha256:') === 0) {
        $parts = explode(':', $hash, 3);
        if (count($parts) === 3) {
            $salt = $parts[1];
            $expected = $parts[2];
            $actual = hash('sha256', $salt . $plain);
            if (hash_equals($expected, $actual)) {
                $admin['password_hash'] = password_hash($plain, PASSWORD_DEFAULT);
                return true;
            }
        }
        return false;
    }
    return password_verify($plain, $hash);
}

function sanitize_admin_public(array $u): array {
    return [
        'id' => (string)($u['id'] ?? ''),
        'name' => (string)($u['name'] ?? ''),
        'phone' => (string)($u['phone'] ?? ''),
        'role' => (string)($u['role'] ?? 'admin'),
        'active' => (bool)($u['active'] ?? true),
        'createdAt' => $u['createdAt'] ?? null,
    ];
}

function require_auth(): array {
    $uid = $_SESSION['crm_user_id'] ?? null;
    if (!$uid) {
        json_response(['ok' => false, 'error' => 'Não autenticado.'], 401);
    }
    $admins = read_json_file(ADMINS_FILE, []);
    foreach ($admins as $u) {
        if (($u['id'] ?? '') === $uid) {
            if (!($u['active'] ?? true)) {
                $_SESSION = [];
                session_destroy();
                json_response(['ok' => false, 'error' => 'Seu acesso ao CRM está desativado.'], 403);
            }
            return $u;
        }
    }
    $_SESSION = [];
    session_destroy();
    json_response(['ok' => false, 'error' => 'Sessão inválida.'], 401);
}

function default_crm_data(): array {
    return [
        'settings' => [
            'brandName' => 'Ares Consultoria Fitness',
            'plans' => [
                ['id' => 'mensal', 'name' => 'Mensal', 'days' => 30, 'price' => 250],
                ['id' => 'trimestral', 'name' => 'Trimestral', 'days' => 90, 'price' => 660],
                ['id' => 'semestral', 'name' => 'Semestral', 'days' => 180, 'price' => 1200],
            ],
            'templates' => [
                'leadFollowup' => 'Olá {nome}! Tudo bem? Passando para saber se ficou alguma dúvida sobre a consultoria do Time Ares. Vamos dar o primeiro passo?',
                'renewalReminder' => 'Olá {nome}! Tudo certo? Seu plano {plano} da consultoria Ares vence em {vencimento}. Quer já garantir sua renovação para manter a sequência sem pausa?',
                'welcomeStudent' => 'Bem-vindo(a) ao Time Ares, {nome}! Seu plano {plano} já está ativo. Qualquer dúvida no início, pode me chamar aqui.',
            ],
        ],
        'leads' => [],
        'students' => [],
        'payments' => [],
    ];
}

function load_crm_data(): array {
    $defaults = default_crm_data();
    $crm = read_json_file(CRM_FILE, $defaults);
    if (!isset($crm['settings']) || !is_array($crm['settings'])) {
        $crm['settings'] = $defaults['settings'];
    }
    if (empty($crm['settings']['plans']) || !is_array($crm['settings']['plans'])) {
        $crm['settings']['plans'] = $defaults['settings']['plans'];
    }
    if (!isset($crm['settings']['templates']) || !is_array($crm['settings']['templates'])) {
        $crm['settings']['templates'] = $defaults['settings']['templates'];
    } else {
        $crm['settings']['templates'] = array_merge($defaults['settings']['templates'], $crm['settings']['templates']);
    }
    if (!isset($crm['leads']) || !is_array($crm['leads'])) {
        $crm['leads'] = [];
    }
    if (!isset($crm['students']) || !is_array($crm['students'])) {
        $crm['students'] = [];
    }
    if (!isset($crm['payments']) || !is_array($crm['payments'])) {
        $crm['payments'] = [];
    }
    return $crm;
}

function find_plan(array $crm, string $planId): ?array {
    foreach (($crm['settings']['plans'] ?? []) as $plan) {
        if (($plan['id'] ?? '') === $planId) {
            return $plan;
        }
    }
    return $crm['settings']['plans'][0] ?? null;
}

function is_valid_date(string $date): bool {
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
        return false;
    }
    $dt = DateTime::createFromFormat('Y-m-d', $date);
    return $dt !== false && $dt->format('Y-m-d') === $date;
}

function add_days_to_date(string $baseDate, int $days): string {
    $safeBase = is_valid_date($baseDate) ? $baseDate : date('Y-m-d');
    $dt = DateTime::createFromFormat('Y-m-d', $safeBase);
    if ($dt === false) {
        $dt = new DateTime('today');
    }
    $dt->modify('+' . max(1, $days) . ' days');
    return $dt->format('Y-m-d');
}

function stage_label(string $stage): string {
    $map = [
        'novo' => 'Novo Lead',
        'conversa' => 'Em Conversa',
        'proposta' => 'Proposta Enviada',
        'fechado' => 'Fechado',
        'perdido' => 'Perdido',
    ];
    return $map[$stage] ?? $stage;
}

function make_history_entry(string $text, string $byName): array {
    return [
        'id' => 'his_' . bin2hex(random_bytes(4)),
        'date' => date('c'),
        'text' => $text,
        'by' => $byName,
    ];
}

function require_post(): void {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        json_response(['ok' => false, 'error' => 'Método não permitido.'], 405);
    }
}

$action = (string)($_GET['action'] ?? '');

switch ($action) {
    case 'me':
        $uid = $_SESSION['crm_user_id'] ?? null;
        if (!$uid) {
            json_response(['ok' => true, 'authenticated' => false]);
        }
        $admins = read_json_file(ADMINS_FILE, []);
        foreach ($admins as $u) {
            if (($u['id'] ?? '') === $uid && ($u['active'] ?? true)) {
                json_response([
                    'ok' => true,
                    'authenticated' => true,
                    'user' => sanitize_admin_public($u),
                    'crm' => load_crm_data(),
                ]);
            }
        }
        $_SESSION = [];
        json_response(['ok' => true, 'authenticated' => false]);
        break;

    case 'login':
        require_post();
        $input = get_json_input();
        $phone = normalize_phone((string)($input['phone'] ?? ''));
        $password = (string)($input['password'] ?? '');
        if ($phone === '' || $password === '') {
            json_response(['ok' => false, 'error' => 'Informe seu número de WhatsApp e sua senha.'], 400);
        }
        $admins = read_json_file(ADMINS_FILE, []);
        $matchedIdx = null;
        foreach ($admins as $idx => $u) {
            if (normalize_phone((string)($u['phone'] ?? '')) === $phone) {
                $matchedIdx = $idx;
                break;
            }
        }
        if ($matchedIdx === null) {
            json_response(['ok' => false, 'error' => 'Número não autorizado ou senha incorreta.'], 401);
        }
        $user = $admins[$matchedIdx];
        if (!($user['active'] ?? true)) {
            json_response(['ok' => false, 'error' => 'Seu acesso ao CRM está desativado.'], 403);
        }
        if (!verify_admin_password($password, $user)) {
            json_response(['ok' => false, 'error' => 'Número não autorizado ou senha incorreta.'], 401);
        }
        $admins[$matchedIdx] = $user;
        write_json_file(ADMINS_FILE, $admins);
        session_regenerate_id(true);
        $_SESSION['crm_user_id'] = $user['id'];
        json_response([
            'ok' => true,
            'user' => sanitize_admin_public($user),
            'crm' => load_crm_data(),
        ]);
        break;

    case 'logout':
        require_post();
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], (bool)$params['secure'], (bool)$params['httponly']);
        }
        session_destroy();
        json_response(['ok' => true]);
        break;

    case 'save_lead':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $crm = load_crm_data();

        $id = trim((string)($input['id'] ?? ''));
        $name = trim((string)($input['name'] ?? ''));
        $phone = normalize_phone((string)($input['phone'] ?? ''));
        $source = trim((string)($input['source'] ?? 'Instagram'));
        $goal = trim((string)($input['goal'] ?? ''));
        $planId = trim((string)($input['planId'] ?? 'mensal'));
        $stage = trim((string)($input['stage'] ?? 'novo'));
        $validStages = ['novo', 'conversa', 'proposta', 'fechado', 'perdido'];
        if (!in_array($stage, $validStages, true)) {
            $stage = 'novo';
        }
        $nextFollowUp = trim((string)($input['nextFollowUp'] ?? ''));
        if ($nextFollowUp !== '' && !is_valid_date($nextFollowUp)) {
            $nextFollowUp = '';
        }
        $notes = trim((string)($input['notes'] ?? ''));

        if ($name === '' || strlen($phone) < 10 || strlen($phone) > 11) {
            json_response(['ok' => false, 'error' => 'Informe o nome e um WhatsApp válido com DDD.'], 400);
        }

        $plan = find_plan($crm, $planId);
        $value = isset($input['value']) && is_numeric($input['value'])
            ? max(0, (float)$input['value'])
            : (float)($plan['price'] ?? 0);

        $savedLead = null;
        if ($id !== '') {
            $found = false;
            foreach ($crm['leads'] as $idx => $lead) {
                if (($lead['id'] ?? '') === $id) {
                    $history = is_array($lead['history'] ?? null) ? $lead['history'] : [];
                    if (($lead['stage'] ?? 'novo') !== $stage) {
                        $history[] = make_history_entry('Etapa alterada para ' . stage_label($stage), (string)$actor['name']);
                    }
                    $crm['leads'][$idx] = array_merge($lead, [
                        'name' => $name,
                        'phone' => $phone,
                        'source' => $source,
                        'goal' => $goal,
                        'planId' => $plan['id'] ?? $planId,
                        'value' => $value,
                        'stage' => $stage,
                        'nextFollowUp' => $nextFollowUp,
                        'notes' => $notes,
                        'history' => $history,
                        'updatedAt' => date('c'),
                    ]);
                    $savedLead = $crm['leads'][$idx];
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                json_response(['ok' => false, 'error' => 'Lead não encontrado.'], 404);
            }
        } else {
            $savedLead = [
                'id' => 'lead_' . bin2hex(random_bytes(5)),
                'name' => $name,
                'phone' => $phone,
                'source' => $source,
                'goal' => $goal,
                'planId' => $plan['id'] ?? $planId,
                'value' => $value,
                'stage' => $stage,
                'nextFollowUp' => $nextFollowUp,
                'notes' => $notes,
                'history' => [
                    make_history_entry('Lead cadastrado na etapa ' . stage_label($stage), (string)$actor['name']),
                ],
                'createdAt' => date('c'),
                'updatedAt' => date('c'),
            ];
            array_unshift($crm['leads'], $savedLead);
        }

        if (!write_json_file(CRM_FILE, $crm)) {
            json_response(['ok' => false, 'error' => 'Erro ao salvar dados do CRM.'], 500);
        }
        json_response(['ok' => true, 'crm' => $crm, 'lead' => $savedLead]);
        break;

    case 'move_lead':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        $stage = trim((string)($input['stage'] ?? ''));
        $validStages = ['novo', 'conversa', 'proposta', 'fechado', 'perdido'];
        if ($id === '' || !in_array($stage, $validStages, true)) {
            json_response(['ok' => false, 'error' => 'Parâmetros inválidos.'], 400);
        }
        $crm = load_crm_data();
        $found = false;
        foreach ($crm['leads'] as $idx => $lead) {
            if (($lead['id'] ?? '') === $id) {
                if (($lead['stage'] ?? '') !== $stage) {
                    $history = is_array($lead['history'] ?? null) ? $lead['history'] : [];
                    $history[] = make_history_entry('Movido para ' . stage_label($stage), (string)$actor['name']);
                    $crm['leads'][$idx]['stage'] = $stage;
                    $crm['leads'][$idx]['history'] = $history;
                    $crm['leads'][$idx]['updatedAt'] = date('c');
                }
                $found = true;
                break;
            }
        }
        if (!$found) {
            json_response(['ok' => false, 'error' => 'Lead não encontrado.'], 404);
        }
        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm]);
        break;

    case 'add_lead_note':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        $text = trim((string)($input['text'] ?? ''));
        if ($id === '' || $text === '') {
            json_response(['ok' => false, 'error' => 'Escreva uma anotação antes de salvar.'], 400);
        }
        $crm = load_crm_data();
        $found = false;
        foreach ($crm['leads'] as $idx => $lead) {
            if (($lead['id'] ?? '') === $id) {
                $history = is_array($lead['history'] ?? null) ? $lead['history'] : [];
                $history[] = make_history_entry($text, (string)$actor['name']);
                $crm['leads'][$idx]['history'] = $history;
                $crm['leads'][$idx]['updatedAt'] = date('c');
                $found = true;
                break;
            }
        }
        if (!$found) {
            json_response(['ok' => false, 'error' => 'Lead não encontrado.'], 404);
        }
        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm]);
        break;

    case 'delete_lead':
        require_post();
        require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        if ($id === '') {
            json_response(['ok' => false, 'error' => 'Lead inválido.'], 400);
        }
        $crm = load_crm_data();
        $crm['leads'] = array_values(array_filter($crm['leads'], function ($l) use ($id) {
            return ($l['id'] ?? '') !== $id;
        }));
        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm]);
        break;

    case 'convert_lead':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        if ($id === '') {
            json_response(['ok' => false, 'error' => 'Lead inválido.'], 400);
        }
        $crm = load_crm_data();
        $leadIdx = null;
        foreach ($crm['leads'] as $idx => $l) {
            if (($l['id'] ?? '') === $id) {
                $leadIdx = $idx;
                break;
            }
        }
        if ($leadIdx === null) {
            json_response(['ok' => false, 'error' => 'Lead não encontrado.'], 404);
        }

        $lead = $crm['leads'][$leadIdx];
        $planId = trim((string)($input['planId'] ?? ($lead['planId'] ?? 'mensal')));
        $plan = find_plan($crm, $planId);
        $planDays = (int)($plan['days'] ?? 30);
        $planName = (string)($plan['name'] ?? 'Mensal');
        $value = isset($input['value']) && is_numeric($input['value'])
            ? max(0, (float)$input['value'])
            : (float)($lead['value'] ?? ($plan['price'] ?? 0));

        $startDate = trim((string)($input['startDate'] ?? date('Y-m-d')));
        if (!is_valid_date($startDate)) {
            $startDate = date('Y-m-d');
        }
        $endDate = trim((string)($input['endDate'] ?? ''));
        if (!is_valid_date($endDate)) {
            $endDate = add_days_to_date($startDate, $planDays);
        }
        $paymentStatus = ($input['paymentStatus'] ?? 'paid') === 'pending' ? 'pending' : 'paid';

        $studentId = 'stu_' . bin2hex(random_bytes(5));
        $student = [
            'id' => $studentId,
            'name' => (string)$lead['name'],
            'phone' => (string)$lead['phone'],
            'goal' => (string)($lead['goal'] ?? ''),
            'source' => (string)($lead['source'] ?? ''),
            'planId' => (string)($plan['id'] ?? $planId),
            'planName' => $planName,
            'value' => $value,
            'startDate' => $startDate,
            'endDate' => $endDate,
            'status' => 'ativo',
            'paymentStatus' => $paymentStatus,
            'notes' => (string)($lead['notes'] ?? ''),
            'leadId' => $id,
            'history' => [
                make_history_entry('Convertido de lead para aluno ativo · Plano ' . $planName . ' (R$ ' . number_format($value, 2, ',', '.') . ')', (string)$actor['name']),
            ],
            'createdAt' => date('c'),
            'updatedAt' => date('c'),
        ];
        array_unshift($crm['students'], $student);

        $leadHistory = is_array($lead['history'] ?? null) ? $lead['history'] : [];
        $leadHistory[] = make_history_entry('Fechado e convertido para Aluno Ativo (' . $planName . ')', (string)$actor['name']);
        $crm['leads'][$leadIdx]['stage'] = 'fechado';
        $crm['leads'][$leadIdx]['planId'] = (string)($plan['id'] ?? $planId);
        $crm['leads'][$leadIdx]['value'] = $value;
        $crm['leads'][$leadIdx]['convertedStudentId'] = $studentId;
        $crm['leads'][$leadIdx]['history'] = $leadHistory;
        $crm['leads'][$leadIdx]['updatedAt'] = date('c');

        if ($paymentStatus === 'paid' && $value > 0) {
            array_unshift($crm['payments'], [
                'id' => 'pay_' . bin2hex(random_bytes(5)),
                'studentId' => $studentId,
                'studentName' => $student['name'],
                'planId' => $student['planId'],
                'planName' => $planName,
                'value' => $value,
                'date' => $startDate,
                'type' => 'novo',
                'status' => 'paid',
                'createdAt' => date('c'),
            ]);
        }

        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm, 'student' => $student]);
        break;

    case 'save_student':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $crm = load_crm_data();

        $id = trim((string)($input['id'] ?? ''));
        $name = trim((string)($input['name'] ?? ''));
        $phone = normalize_phone((string)($input['phone'] ?? ''));
        $goal = trim((string)($input['goal'] ?? ''));
        $planId = trim((string)($input['planId'] ?? 'mensal'));
        $plan = find_plan($crm, $planId);
        $planName = trim((string)($input['planName'] ?? ($plan['name'] ?? 'Mensal')));
        $planDays = (int)($plan['days'] ?? 30);

        if ($name === '' || strlen($phone) < 10 || strlen($phone) > 11) {
            json_response(['ok' => false, 'error' => 'Informe o nome e um WhatsApp válido com DDD.'], 400);
        }

        $value = isset($input['value']) && is_numeric($input['value'])
            ? max(0, (float)$input['value'])
            : (float)($plan['price'] ?? 0);
        $startDate = trim((string)($input['startDate'] ?? date('Y-m-d')));
        if (!is_valid_date($startDate)) {
            $startDate = date('Y-m-d');
        }
        $endDate = trim((string)($input['endDate'] ?? ''));
        if (!is_valid_date($endDate)) {
            $endDate = add_days_to_date($startDate, $planDays);
        }
        $status = trim((string)($input['status'] ?? 'ativo'));
        if (!in_array($status, ['ativo', 'pausado', 'cancelado'], true)) {
            $status = 'ativo';
        }
        $paymentStatus = ($input['paymentStatus'] ?? 'paid') === 'pending' ? 'pending' : 'paid';
        $notes = trim((string)($input['notes'] ?? ''));

        $savedStudent = null;
        if ($id !== '') {
            $found = false;
            foreach ($crm['students'] as $idx => $s) {
                if (($s['id'] ?? '') === $id) {
                    $history = is_array($s['history'] ?? null) ? $s['history'] : [];
                    if (($s['status'] ?? 'ativo') !== $status) {
                        $history[] = make_history_entry('Status alterado para ' . ucfirst($status), (string)$actor['name']);
                    }
                    $crm['students'][$idx] = array_merge($s, [
                        'name' => $name,
                        'phone' => $phone,
                        'goal' => $goal,
                        'planId' => (string)($plan['id'] ?? $planId),
                        'planName' => $planName,
                        'value' => $value,
                        'startDate' => $startDate,
                        'endDate' => $endDate,
                        'status' => $status,
                        'paymentStatus' => $paymentStatus,
                        'notes' => $notes,
                        'history' => $history,
                        'updatedAt' => date('c'),
                    ]);
                    $savedStudent = $crm['students'][$idx];
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                json_response(['ok' => false, 'error' => 'Aluno não encontrado.'], 404);
            }
        } else {
            $studentId = 'stu_' . bin2hex(random_bytes(5));
            $savedStudent = [
                'id' => $studentId,
                'name' => $name,
                'phone' => $phone,
                'goal' => $goal,
                'planId' => (string)($plan['id'] ?? $planId),
                'planName' => $planName,
                'value' => $value,
                'startDate' => $startDate,
                'endDate' => $endDate,
                'status' => $status,
                'paymentStatus' => $paymentStatus,
                'notes' => $notes,
                'history' => [
                    make_history_entry('Aluno cadastrado · Plano ' . $planName . ' (R$ ' . number_format($value, 2, ',', '.') . ')', (string)$actor['name']),
                ],
                'createdAt' => date('c'),
                'updatedAt' => date('c'),
            ];
            array_unshift($crm['students'], $savedStudent);

            if ($paymentStatus === 'paid' && $value > 0) {
                array_unshift($crm['payments'], [
                    'id' => 'pay_' . bin2hex(random_bytes(5)),
                    'studentId' => $studentId,
                    'studentName' => $name,
                    'planId' => $savedStudent['planId'],
                    'planName' => $planName,
                    'value' => $value,
                    'date' => $startDate,
                    'type' => 'novo',
                    'status' => 'paid',
                    'createdAt' => date('c'),
                ]);
            }
        }

        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm, 'student' => $savedStudent]);
        break;

    case 'renew_student':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        if ($id === '') {
            json_response(['ok' => false, 'error' => 'Aluno inválido.'], 400);
        }
        $crm = load_crm_data();
        $idxFound = null;
        foreach ($crm['students'] as $idx => $s) {
            if (($s['id'] ?? '') === $id) {
                $idxFound = $idx;
                break;
            }
        }
        if ($idxFound === null) {
            json_response(['ok' => false, 'error' => 'Aluno não encontrado.'], 404);
        }

        $s = $crm['students'][$idxFound];
        $planId = trim((string)($input['planId'] ?? ($s['planId'] ?? 'mensal')));
        $plan = find_plan($crm, $planId);
        $planName = (string)($plan['name'] ?? 'Mensal');
        $planDays = (int)($plan['days'] ?? 30);
        $value = isset($input['value']) && is_numeric($input['value'])
            ? max(0, (float)$input['value'])
            : (float)($plan['price'] ?? ($s['value'] ?? 0));
        $payDate = trim((string)($input['date'] ?? date('Y-m-d')));
        if (!is_valid_date($payDate)) {
            $payDate = date('Y-m-d');
        }
        $paymentStatus = ($input['paymentStatus'] ?? 'paid') === 'pending' ? 'pending' : 'paid';

        $today = date('Y-m-d');
        $curEnd = (string)($s['endDate'] ?? '');
        $baseDate = (is_valid_date($curEnd) && $curEnd > $today) ? $curEnd : $today;
        $newEndDate = add_days_to_date($baseDate, $planDays);

        $history = is_array($s['history'] ?? null) ? $s['history'] : [];
        $history[] = make_history_entry(
            'Plano renovado (' . $planName . ' · + ' . $planDays . ' dias até ' . date('d/m/Y', strtotime($newEndDate)) . ')',
            (string)$actor['name']
        );

        $crm['students'][$idxFound] = array_merge($s, [
            'planId' => (string)($plan['id'] ?? $planId),
            'planName' => $planName,
            'value' => $value,
            'endDate' => $newEndDate,
            'status' => 'ativo',
            'paymentStatus' => $paymentStatus,
            'history' => $history,
            'updatedAt' => date('c'),
        ]);

        if ($value > 0) {
            array_unshift($crm['payments'], [
                'id' => 'pay_' . bin2hex(random_bytes(5)),
                'studentId' => $id,
                'studentName' => (string)$s['name'],
                'planId' => (string)($plan['id'] ?? $planId),
                'planName' => $planName,
                'value' => $value,
                'date' => $payDate,
                'type' => 'renovacao',
                'status' => $paymentStatus,
                'createdAt' => date('c'),
            ]);
        }

        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm, 'student' => $crm['students'][$idxFound]]);
        break;

    case 'add_student_note':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        $text = trim((string)($input['text'] ?? ''));
        if ($id === '' || $text === '') {
            json_response(['ok' => false, 'error' => 'Escreva uma anotação antes de salvar.'], 400);
        }
        $crm = load_crm_data();
        $found = false;
        foreach ($crm['students'] as $idx => $s) {
            if (($s['id'] ?? '') === $id) {
                $history = is_array($s['history'] ?? null) ? $s['history'] : [];
                $history[] = make_history_entry($text, (string)$actor['name']);
                $crm['students'][$idx]['history'] = $history;
                $crm['students'][$idx]['updatedAt'] = date('c');
                $found = true;
                break;
            }
        }
        if (!$found) {
            json_response(['ok' => false, 'error' => 'Aluno não encontrado.'], 404);
        }
        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm]);
        break;

    case 'delete_student':
        require_post();
        require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        if ($id === '') {
            json_response(['ok' => false, 'error' => 'Aluno inválido.'], 400);
        }
        $crm = load_crm_data();
        $crm['students'] = array_values(array_filter($crm['students'], function ($s) use ($id) {
            return ($s['id'] ?? '') !== $id;
        }));
        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm]);
        break;

    case 'save_settings':
        require_post();
        require_auth();
        $input = get_json_input();
        $crm = load_crm_data();

        if (isset($input['plans']) && is_array($input['plans'])) {
            $cleanPlans = [];
            foreach ($input['plans'] as $idx => $p) {
                if (!is_array($p)) {
                    continue;
                }
                $pName = trim((string)($p['name'] ?? ''));
                if ($pName === '') {
                    continue;
                }
                $pId = trim((string)($p['id'] ?? ''));
                if ($pId === '') {
                    $pId = 'plano_' . ($idx + 1) . '_' . bin2hex(random_bytes(2));
                }
                $pDays = max(1, (int)($p['days'] ?? 30));
                $pPrice = max(0, (float)($p['price'] ?? 0));
                $cleanPlans[] = [
                    'id' => $pId,
                    'name' => $pName,
                    'days' => $pDays,
                    'price' => $pPrice,
                ];
            }
            if (count($cleanPlans) > 0) {
                $crm['settings']['plans'] = $cleanPlans;
            }
        }

        if (isset($input['templates']) && is_array($input['templates'])) {
            foreach (['leadFollowup', 'renewalReminder', 'welcomeStudent'] as $k) {
                if (isset($input['templates'][$k])) {
                    $crm['settings']['templates'][$k] = trim((string)$input['templates'][$k]);
                }
            }
        }

        write_json_file(CRM_FILE, $crm);
        json_response(['ok' => true, 'crm' => $crm]);
        break;

    case 'list_admins':
        require_auth();
        $admins = read_json_file(ADMINS_FILE, []);
        json_response(['ok' => true, 'admins' => array_map('sanitize_admin_public', $admins)]);
        break;

    case 'save_admin':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        $name = trim((string)($input['name'] ?? ''));
        $phone = normalize_phone((string)($input['phone'] ?? ''));
        $active = isset($input['active']) ? (bool)$input['active'] : true;
        $password = (string)($input['password'] ?? '');

        if ($name === '' || strlen($phone) < 10 || strlen($phone) > 11) {
            json_response(['ok' => false, 'error' => 'Informe o nome e um WhatsApp válido com DDD.'], 400);
        }

        $admins = read_json_file(ADMINS_FILE, []);
        foreach ($admins as $u) {
            if (($u['id'] ?? '') !== $id && normalize_phone((string)($u['phone'] ?? '')) === $phone) {
                json_response(['ok' => false, 'error' => 'Já existe um administrador com este número.'], 409);
            }
        }

        if ($id !== '') {
            $found = false;
            foreach ($admins as $idx => $u) {
                if (($u['id'] ?? '') === $id) {
                    if ($id === $actor['id'] && !$active) {
                        json_response(['ok' => false, 'error' => 'Você não pode desativar o seu próprio acesso.'], 400);
                    }
                    $admins[$idx]['name'] = $name;
                    $admins[$idx]['phone'] = $phone;
                    $admins[$idx]['active'] = $active;
                    if ($password !== '') {
                        if (strlen($password) < 4) {
                            json_response(['ok' => false, 'error' => 'A senha deve ter pelo menos 4 caracteres.'], 400);
                        }
                        $admins[$idx]['password_hash'] = password_hash($password, PASSWORD_DEFAULT);
                    }
                    $found = true;
                    break;
                }
            }
            if (!$found) {
                json_response(['ok' => false, 'error' => 'Usuário não encontrado.'], 404);
            }
        } else {
            if (strlen($password) < 4) {
                json_response(['ok' => false, 'error' => 'Defina uma senha inicial com pelo menos 4 caracteres.'], 400);
            }
            $admins[] = [
                'id' => 'usr_' . bin2hex(random_bytes(5)),
                'name' => $name,
                'phone' => $phone,
                'role' => 'admin',
                'active' => $active,
                'password_hash' => password_hash($password, PASSWORD_DEFAULT),
                'createdAt' => date('c'),
            ];
        }

        write_json_file(ADMINS_FILE, $admins);
        json_response(['ok' => true, 'admins' => array_map('sanitize_admin_public', $admins)]);
        break;

    case 'delete_admin':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $id = trim((string)($input['id'] ?? ''));
        if ($id === '' || $id === $actor['id']) {
            json_response(['ok' => false, 'error' => 'Você não pode excluir o seu próprio usuário.'], 400);
        }
        $admins = read_json_file(ADMINS_FILE, []);
        $filtered = array_values(array_filter($admins, function ($u) use ($id) {
            return ($u['id'] ?? '') !== $id;
        }));
        write_json_file(ADMINS_FILE, $filtered);
        json_response(['ok' => true, 'admins' => array_map('sanitize_admin_public', $filtered)]);
        break;

    case 'change_password':
        require_post();
        $actor = require_auth();
        $input = get_json_input();
        $newPass = (string)($input['newPassword'] ?? '');
        if (strlen($newPass) < 4) {
            json_response(['ok' => false, 'error' => 'A nova senha deve ter pelo menos 4 caracteres.'], 400);
        }
        $admins = read_json_file(ADMINS_FILE, []);
        foreach ($admins as $idx => $u) {
            if (($u['id'] ?? '') === $actor['id']) {
                $admins[$idx]['password_hash'] = password_hash($newPass, PASSWORD_DEFAULT);
                break;
            }
        }
        write_json_file(ADMINS_FILE, $admins);
        json_response(['ok' => true]);
        break;

    default:
        json_response(['ok' => false, 'error' => 'Ação desconhecida.'], 404);
}
