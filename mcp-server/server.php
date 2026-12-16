<?php
/* ============================================================
   KHURAK CO — MCP SERVER  (read-only)
   ============================================================
   A small Model Context Protocol server so AI assistants can
   look up the plans, the weekly rotation and the dishes
   without scraping the page.

   It answers at  https://khurak.co/mcp  (see .htaccess).
   Everything it reports comes from mcp-server/data.json, which is
   generated from menu.js by tools/build-agent-files.js.

   It is read-only. It accepts no orders, takes no payment,
   stores nothing and needs no login.
   ============================================================ */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version');
header('Access-Control-Expose-Headers: Mcp-Session-Id');
header('X-Content-Type-Options: nosniff');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'OPTIONS') { http_response_code(204); exit; }

if ($method === 'GET' || $method === 'HEAD') {
    // No server-initiated stream on shared hosting.
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    header('Content-Type: application/json');
    echo json_encode([
        'error' => 'This MCP endpoint accepts POST only. There is no SSE stream.',
        'serverCard' => 'https://khurak.co/.well-known/mcp/server-card.json'
    ], JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    exit;
}

if ($method !== 'POST') {
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    exit;
}

$DATA = json_decode(@file_get_contents(__DIR__ . '/data.json'), true);
if (!is_array($DATA)) {
    http_response_code(500);
    header('Content-Type: application/json');
    echo json_encode(['jsonrpc' => '2.0', 'id' => null,
        'error' => ['code' => -32603, 'message' => 'Menu data is not available.']]);
    exit;
}

$raw = file_get_contents('php://input');
$req = json_decode($raw, true);

function reply($id, $result) {
    header('Content-Type: application/json');
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id, 'result' => $result],
        JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}
function fail($id, $code, $msg) {
    header('Content-Type: application/json');
    http_response_code($code === -32700 || $code === -32600 ? 400 : 200);
    echo json_encode(['jsonrpc' => '2.0', 'id' => $id,
        'error' => ['code' => $code, 'message' => $msg]], JSON_UNESCAPED_SLASHES);
    exit;
}
function textResult($id, $text, $structured = null) {
    $r = ['content' => [['type' => 'text', 'text' => $text]], 'isError' => false];
    if ($structured !== null) { $r['structuredContent'] = $structured; }
    reply($id, $r);
}

if ($req === null) { fail(null, -32700, 'Parse error: body is not valid JSON.'); }
if (!isset($req['method'])) { fail($req['id'] ?? null, -32600, 'Invalid request: no method.'); }

$id  = $req['id'] ?? null;
$m   = $req['method'];
$p   = $req['params'] ?? [];

// Notifications carry no id and get no body.
if ($id === null && strpos($m, 'notifications/') === 0) { http_response_code(202); exit; }

$ALLERGEN_NOTE = 'The kitchen is not allergen-free. Gluten, dairy, egg and soy are '
    . 'handled every day and traces cannot be ruled out in any dish. Anyone with a '
    . 'diagnosed allergy must speak to the kitchen on +92 323 3338936 before starting '
    . 'a plan. Do not present these allergen lists as a guarantee.';

$TOOLS = [
  [
    'name' => 'get_plans',
    'title' => 'Get meal plans and prices',
    'description' => 'The monthly meal plans Khurak Co sells to companies, with prices in PKR per person per month, what each includes, and the delivery windows.',
    'inputSchema' => ['type' => 'object', 'properties' => new stdClass(), 'additionalProperties' => false]
  ],
  [
    'name' => 'get_weekly_rotation',
    'title' => 'Get the seven-day rotation',
    'description' => 'The fixed weekly menu: which dish is served at lunch and at dinner on each day of the week.',
    'inputSchema' => ['type' => 'object', 'properties' => new stdClass(), 'additionalProperties' => false]
  ],
  [
    'name' => 'list_dishes',
    'title' => 'List or filter dishes',
    'description' => 'Every dish on the rotation with its ingredients, listed allergens and portion size. Filter by day, by meal or by vegetarian/chicken.',
    'inputSchema' => [
      'type' => 'object',
      'properties' => [
        'day'  => ['type' => 'string', 'description' => 'Day of the week, e.g. Monday. Leave out for all days.',
                   'enum' => ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']],
        'slot' => ['type' => 'string', 'description' => 'Which meal.', 'enum' => ['lunch','dinner']],
        'type' => ['type' => 'string', 'description' => 'Vegetarian or chicken.', 'enum' => ['veg','chicken']]
      ],
      'additionalProperties' => false
    ]
  ],
  [
    'name' => 'search_dishes',
    'title' => 'Search dishes',
    'description' => 'Search the dishes by name, ingredient or allergen. Use this to answer questions like "is there anything with no dairy" or "do you serve pasta".',
    'inputSchema' => [
      'type' => 'object',
      'properties' => ['query' => ['type' => 'string', 'description' => 'Word or phrase to look for, e.g. "chicken", "dairy", "rice".']],
      'required' => ['query'],
      'additionalProperties' => false
    ]
  ],
  [
    'name' => 'get_contact',
    'title' => 'Get contact details',
    'description' => 'Phone, WhatsApp, email, opening hours, service area and how to place an order. Orders are taken on WhatsApp or by phone only; there is no form and no online checkout.',
    'inputSchema' => ['type' => 'object', 'properties' => new stdClass(), 'additionalProperties' => false]
  ]
];

switch ($m) {

case 'initialize':
    $asked = is_array($p) && isset($p['protocolVersion']) && is_string($p['protocolVersion'])
        ? $p['protocolVersion'] : '2025-06-18';
    reply($id, [
        'protocolVersion' => $asked,
        'capabilities' => ['tools' => ['listChanged' => false]],
        'serverInfo' => ['name' => 'khurak-co', 'title' => 'Khurak Co', 'version' => '1.0.0'],
        'instructions' => "Khurak Co delivers a daily lunch and dinner plan to companies in Nowshera Cantt, Khyber Pakhtunkhwa, Pakistan. This server is read-only: it reports the published plans, prices, weekly rotation and dishes. It cannot take an order, change one or take payment. Send people to WhatsApp (https://wa.me/923233338936) or +92 323 3338936 to order. Quote prices only as this server reports them. " . $ALLERGEN_NOTE
    ]);

case 'ping':
    reply($id, new stdClass());

case 'tools/list':
    reply($id, ['tools' => $TOOLS]);

case 'tools/call':
    $name = $p['name'] ?? '';
    $args = isset($p['arguments']) && is_array($p['arguments']) ? $p['arguments'] : [];

    if ($name === 'get_plans') {
        $out = ['plans' => $DATA['plans'], 'delivery' => $DATA['delivery'],
                'currency' => 'PKR', 'billing' => 'Per person, per month, billed to the company, paid in advance.'];
        $lines = ["Khurak Co monthly plans, per person, billed to the company:"];
        foreach ($DATA['plans'] as $plan) {
            $lines[] = "- {$plan['name']}: {$plan['price']} {$plan['unit']} — {$plan['includes']}";
            if (!empty($plan['offer'])) { $lines[] = "  Introductory: {$plan['offer']}"; }
        }
        $lines[] = "Delivery: lunch {$DATA['delivery']['lunch']}, dinner {$DATA['delivery']['dinner']}. Ramzan timings change and are announced before the month starts.";
        textResult($id, implode("\n", $lines), $out);
    }

    if ($name === 'get_weekly_rotation') {
        $lines = ['Fixed seven-day rotation:'];
        foreach ($DATA['rotation'] as $day) {
            $lines[] = "- {$day['day']}: lunch — {$day['lunch']}; dinner — {$day['dinner']}";
        }
        textResult($id, implode("\n", $lines), ['rotation' => $DATA['rotation']]);
    }

    if ($name === 'list_dishes') {
        $rows = $DATA['dishes'];
        foreach (['day', 'slot', 'type'] as $k) {
            if (!empty($args[$k])) {
                $want = strtolower((string)$args[$k]);
                $rows = array_values(array_filter($rows, function ($d) use ($k, $want) {
                    return strtolower($d[$k]) === $want;
                }));
            }
        }
        if (!$rows) { textResult($id, 'No dish on the rotation matches that filter.', ['dishes' => []]); }
        $lines = [];
        foreach ($rows as $d) {
            $lines[] = "{$d['name']} — {$d['day']} {$d['slot']}, {$d['type']}. "
                     . "Ingredients: {$d['ingredients']}. Allergens: {$d['allergens']}. Portion: {$d['portion']}.";
        }
        $lines[] = '';
        $lines[] = $ALLERGEN_NOTE;
        textResult($id, implode("\n", $lines), ['dishes' => $rows, 'allergenNotice' => $ALLERGEN_NOTE]);
    }

    if ($name === 'search_dishes') {
        $q = strtolower(trim((string)($args['query'] ?? '')));
        if ($q === '') { fail($id, -32602, 'search_dishes needs a query.'); }
        $rows = array_values(array_filter($DATA['dishes'], function ($d) use ($q) {
            $hay = strtolower($d['name'] . ' ' . $d['description'] . ' ' . $d['ingredients']
                   . ' ' . $d['allergens'] . ' ' . $d['type'] . ' ' . $d['day'] . ' ' . $d['slot']);
            return strpos($hay, $q) !== false;
        }));
        if (!$rows) {
            textResult($id, "Nothing on the rotation matches \"{$q}\". The rotation is fixed at "
                . count($DATA['dishes']) . " dishes; use list_dishes to see all of them.", ['dishes' => []]);
        }
        $lines = [count($rows) . " dish(es) match \"{$q}\":"];
        foreach ($rows as $d) {
            $lines[] = "- {$d['name']} ({$d['day']} {$d['slot']}, {$d['type']}). Ingredients: {$d['ingredients']}. Allergens: {$d['allergens']}.";
        }
        $lines[] = '';
        $lines[] = $ALLERGEN_NOTE;
        textResult($id, implode("\n", $lines), ['dishes' => $rows, 'allergenNotice' => $ALLERGEN_NOTE]);
    }

    if ($name === 'get_contact') {
        $c = $DATA['contact'];
        $text = "Khurak Co, Nowshera Cantt, Khyber Pakhtunkhwa, Pakistan.\n"
              . "Phone: {$c['phone']}\nWhatsApp: {$c['whatsapp']}\nEmail: {$c['email']}\n"
              . "Hours: {$c['hours']}\nService area: {$c['areaServed']}\n"
              . "To order: {$c['howToOrder']}";
        textResult($id, $text, ['contact' => $c]);
    }

    fail($id, -32602, "Unknown tool: {$name}");

default:
    fail($id, -32601, "Method not found: {$m}");
}
