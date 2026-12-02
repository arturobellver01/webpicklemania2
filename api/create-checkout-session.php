<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: https://picklemaniaweb.es');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Método no permitido']);
    exit;
}

$config = require __DIR__ . '/config.php';
$autoloadPath = __DIR__ . '/../vendor/autoload.php';
if (!file_exists($autoloadPath)) {
    http_response_code(500);
    echo json_encode(['error' => 'Dependencias de Stripe no instaladas.']);
    exit;
}

require_once $autoloadPath;

\Stripe\Stripe::setApiKey((string)($config['stripe_secret_key'] ?? ''));

$rawBody = file_get_contents('php://input');
$payload = json_decode((string)$rawBody, true);

if (!is_array($payload)) {
    http_response_code(400);
    echo json_encode(['error' => 'JSON inválido']);
    exit;
}

$catalog = [
    'picklemania-black-paddle' => ['price_id' => 'price_1TZAwNQl1Fppe3qeUCGWWHPc', 'unit_amount' => 9000],
    'picklemania-white-paddle' => ['price_id' => 'price_1TZAwsQl1Fppe3qeyJnl6vyx', 'unit_amount' => 9000],
    'picklemania-superpibes-shirt' => ['unit_amount' => 2990, 'allows_personalization' => true],
    'picklemania-superpibes-pants' => ['unit_amount' => 3490, 'allows_personalization' => false],
    'picklemania-superpibes-kit' => ['price_id' => getenv('STRIPE_PRICE_SUPERPIBES_KIT') ?: '', 'unit_amount' => 5990, 'allows_personalization' => true],
    'picklemania-womens-top' => ['unit_amount' => 3490, 'allows_personalization' => true, 'apparel_2026' => true],
    'picklemania-apparel-shirt' => ['unit_amount' => 2990, 'allows_personalization' => true, 'apparel_2026' => true],
    'picklemania-apparel-pants' => ['unit_amount' => 3490, 'allows_personalization' => true, 'apparel_2026' => true],
    'picklemania-apparel-hoodie' => ['unit_amount' => 5990, 'allows_personalization' => true, 'apparel_2026' => true],
    'picklemania-apparel-skirt' => ['unit_amount' => 4990, 'allows_personalization' => true, 'apparel_2026' => true],
];

$items = $payload['items'] ?? [];
if (!is_array($items) || count($items) === 0) {
    http_response_code(400);
    echo json_encode(['error' => 'No hay productos en el carrito.']);
    exit;
}

$lineItems = [];
$subtotalCents = 0;
$configurationMetadata = [];

foreach ($items as $item) {
    if (!is_array($item)) {
        http_response_code(400);
        echo json_encode(['error' => 'Producto no válido en carrito.']);
        exit;
    }

    $productId = (string)($item['productId'] ?? '');
    $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]);

    if (!isset($catalog[$productId])) {
        http_response_code(400);
        echo json_encode(['error' => 'Producto no válido en carrito.']);
        exit;
    }

    $configuration = is_array($item['configuration'] ?? null) ? $item['configuration'] : [];
    // Cada posición conserva la relación exacta entre artículo, cantidad y variantes.
    $configurationMetadata[] = ['product_id' => $productId, 'quantity' => $quantity, 'configuration' => []];
    $metadataIndex = count($configurationMetadata) - 1;
    $editions = ['pro', 'competition'];
    $sizes = ['XS', 'S', 'M', 'L', 'XL'];
    $apparelSizes = ['XS', 'S', 'M', 'L', 'XL', '2XL'];
    if ($quantity === false) { http_response_code(400); echo json_encode(['error' => 'Cantidad no válida.']); exit; }
    if ($productId === 'picklemania-superpibes-kit') {
        if (!in_array($configuration['shirtEdition'] ?? '', $editions, true) || !in_array($configuration['pantsEdition'] ?? '', $editions, true) || !in_array($configuration['shirtSize'] ?? '', $sizes, true) || !in_array($configuration['pantsSize'] ?? '', $sizes, true)) { http_response_code(400); echo json_encode(['error' => 'Configuración de equipación no válida.']); exit; }
    } elseif (!empty($catalog[$productId]['apparel_2026'])) {
        $allowedColorsByProduct = [
            'picklemania-womens-top' => ['Negro', 'Blanco', 'Chocolate', 'Verde salvia', 'Rosa empolvado', 'Azul marino'],
            'picklemania-apparel-shirt' => ['Blanco', 'Naranja'],
            'picklemania-apparel-pants' => ['Negro', 'Blanco', 'Chocolate', 'Verde salvia', 'Rosa empolvado', 'Azul marino'],
            'picklemania-apparel-hoodie' => ['Blanco'],
            'picklemania-apparel-skirt' => ['Negro', 'Blanco', 'Chocolate', 'Verde salvia', 'Rosa empolvado', 'Azul marino'],
        ];
        $color = trim((string)($configuration['color'] ?? ''));
        $customColor = trim((string)($configuration['customColor'] ?? ''));
        $size = (string)($configuration['size'] ?? '');
        $personalized = $configuration['personalized'] ?? null;
        $personalizationName = trim((string)($configuration['personalizationName'] ?? ''));
        $flagCustom = trim((string)($configuration['flagCustom'] ?? ''));
        $validColor = $customColor !== ''
            ? ($color === $customColor && mb_strlen($customColor) <= 40)
            : in_array($color, $allowedColorsByProduct[$productId] ?? [], true);
        $validPersonalization = is_bool($personalized)
            && mb_strlen($personalizationName) <= 24
            && mb_strlen($flagCustom) <= 60
            && (!$personalized || $personalizationName !== '' || $flagCustom !== '');
        $validApparel = $validColor
            && in_array($size, $apparelSizes, true)
            && $validPersonalization;
        if (!$validApparel) { http_response_code(400); echo json_encode(['error' => 'Configuración de prenda Picklemania no válida.']); exit; }
    } elseif (str_starts_with($productId, 'picklemania-superpibes-') && (!in_array($configuration['edition'] ?? '', $editions, true) || !in_array($configuration['size'] ?? '', $sizes, true))) { http_response_code(400); echo json_encode(['error' => 'Configuración de producto no válida.']); exit; }

    $product = $catalog[$productId];
    if ($productId === 'picklemania-superpibes-shirt') {
        $product['price_id'] = getenv($configuration['edition'] === 'pro' ? 'STRIPE_PRICE_SUPERPIBES_SHIRT_PRO' : 'STRIPE_PRICE_SUPERPIBES_SHIRT_COMPETITION') ?: '';
    } elseif (!empty($product['apparel_2026'])) {
        // La nueva colección usa price_data validado en servidor; no requiere crear Prices manuales en Stripe.
    } elseif ($productId === 'picklemania-superpibes-pants') {
        $product['price_id'] = getenv($configuration['edition'] === 'pro' ? 'STRIPE_PRICE_SUPERPIBES_PANTS_PRO' : 'STRIPE_PRICE_SUPERPIBES_PANTS_COMPETITION') ?: '';
    }
    $personalizedApparel = !empty($product['apparel_2026']) && ($configuration['personalized'] ?? false) === true;
    $baseAmount = (int)$product['unit_amount'];
    $supplementAmount = $personalizedApparel ? 500 : 0;
    $unitAmount = $baseAmount + $supplementAmount;
    $subtotalCents += $unitAmount * $quantity;
    if (!empty($product['apparel_2026'])) {
        $apparelNames = [
            'picklemania-womens-top' => 'Tops Picklemania',
            'picklemania-apparel-shirt' => 'Camiseta Picklemania',
            'picklemania-apparel-pants' => 'Pantalón Picklemania',
            'picklemania-apparel-hoodie' => 'Sudadera Picklemania',
            'picklemania-apparel-skirt' => 'Falda Picklemania',
        ];
        $color = trim((string)$configuration['color']);
        $customColor = trim((string)($configuration['customColor'] ?? ''));
        $size = (string)$configuration['size'];
        $personalizationName = trim((string)($configuration['personalizationName'] ?? ''));
        $flagCustom = trim((string)($configuration['flagCustom'] ?? ''));
        $descriptionParts = ['Color: ' . $color, 'Talla: ' . $size];
        if ($personalizedApparel && $personalizationName !== '') $descriptionParts[] = 'Nombre: ' . $personalizationName;
        if ($personalizedApparel && $flagCustom !== '') $descriptionParts[] = 'Bandera personalizada: ' . $flagCustom;
        $lineMetadata = [
            'size' => $size,
            'color' => $color,
            'custom_color' => $customColor,
            'flag_custom' => $personalizedApparel ? $flagCustom : '',
            'personalization_name' => $personalizedApparel ? $personalizationName : '',
            'base_amount_cents' => (string)$baseAmount,
            'supplement_cents' => (string)$supplementAmount,
            'final_unit_amount_cents' => (string)$unitAmount,
        ];
        $lineItems[] = [
            'price_data' => [
                'currency' => 'eur',
                'unit_amount' => $unitAmount,
                'product_data' => [
                    'name' => $apparelNames[$productId] ?? 'Prenda Picklemania',
                    'description' => implode(' · ', $descriptionParts),
                    'metadata' => $lineMetadata,
                ],
            ],
            'quantity' => $quantity,
        ];
    } else {
        if (($product['price_id'] ?? '') === '') { http_response_code(400); echo json_encode(['error' => 'Este producto está pendiente de configuración de precio en Stripe.']); exit; }
        $lineItems[] = ['price' => $product['price_id'], 'quantity' => $quantity];
    }

    $personalizationName = trim((string)($configuration['personalizationName'] ?? ''));
    if ($personalizationName !== '' && $productId !== 'picklemania-womens-top' && empty($product['apparel_2026'])) {
        if (mb_strlen($personalizationName) > 24) { http_response_code(400); echo json_encode(['error' => 'El nombre de personalización es demasiado largo.']); exit; }
        if (empty($product['allows_personalization'])) {
            http_response_code(400);
            echo json_encode(['error' => 'Este producto no admite personalización.']);
            exit;
        }
        $personalizationPrice = getenv('STRIPE_PRICE_SUPERPIBES_PERSONALIZATION') ?: '';
        if ($personalizationPrice === '') {
            http_response_code(400);
            echo json_encode(['error' => 'La personalización está pendiente de configuración en Stripe.']);
            exit;
        }
        $subtotalCents += 500 * $quantity;
        $lineItems[] = ['price' => $personalizationPrice, 'quantity' => $quantity];
    }
    if (!empty($product['apparel_2026'])) {
        $configurationMetadata[$metadataIndex]['configuration'] = [
            'color' => trim((string)$configuration['color']),
            'customColor' => trim((string)($configuration['customColor'] ?? '')),
            'size' => (string)$configuration['size'],
            'personalized' => $personalizedApparel,
            'personalizationName' => $personalizedApparel ? trim((string)($configuration['personalizationName'] ?? '')) : '',
            'flagCustom' => $personalizedApparel ? trim((string)($configuration['flagCustom'] ?? '')) : '',
            'base_amount_cents' => $baseAmount,
            'supplement_cents' => $supplementAmount,
            'final_unit_amount_cents' => $unitAmount,
        ];
    }
    if (str_starts_with($productId, 'picklemania-superpibes-')) {
        $safeConfiguration = $productId === 'picklemania-superpibes-kit'
            ? ['shirtEdition' => $configuration['shirtEdition'], 'shirtSize' => $configuration['shirtSize'], 'pantsEdition' => $configuration['pantsEdition'], 'pantsSize' => $configuration['pantsSize'], 'personalizationName' => $personalizationName]
            : ['edition' => $configuration['edition'], 'size' => $configuration['size'], 'personalizationName' => $personalizationName];
        $configurationMetadata[$metadataIndex]['configuration'] = $safeConfiguration;
    }
}

$customer = $payload['customer'] ?? null;
$hasFixedApparelShipping = false;
$hasNewCollection = false;
foreach ($items as $checkoutItem) {
    $shippingId = (string)($checkoutItem['productId'] ?? '');
    if (str_starts_with($shippingId, 'picklemania-superpibes-') || !empty($catalog[$shippingId]['apparel_2026'])) {
        $hasFixedApparelShipping = true;
    }
    if (!empty($catalog[$shippingId]['apparel_2026'])) $hasNewCollection = true;
}
$shippingRateByZone = [
    'ES' => 495,
    'CANARIAS' => 1995,
    'EU_1' => 1495,
    'EU_2' => 1995,
];

function zoneForShipping(?array $customer, int $subtotalCents): ?string
{
    $supported = ['ES', 'FR', 'IT', 'DE', 'PT', 'BE', 'NL', 'AT', 'PL', 'CZ', 'BG', 'GR', 'RO', 'SE', 'DK', 'FI'];
    $eu1 = ['FR', 'IT', 'DE', 'PT', 'BE', 'NL', 'AT'];
    $eu2 = ['PL', 'CZ', 'BG', 'GR', 'RO', 'SE', 'DK', 'FI'];

    $country = strtoupper((string)($customer['address']['country'] ?? ''));
    $postal = preg_replace('/\s+/', '', (string)($customer['address']['postal_code'] ?? ''));

    if ($country === '' || !in_array($country, $supported, true)) {
        return null;
    }

    if ($country === 'ES') {
        $prefix2 = substr($postal, 0, 2);
        if ($prefix2 === '35' || $prefix2 === '38') {
            return 'CANARIAS';
        }
        return $subtotalCents >= 6000 ? 'FREE' : 'ES';
    }

    if (in_array($country, $eu1, true)) {
        return $subtotalCents >= 13000 ? 'FREE' : 'EU_1';
    }

    if (in_array($country, $eu2, true)) {
        return $subtotalCents >= 18000 ? 'FREE' : 'EU_2';
    }

    return null;
}

try {
    $customerParams = [];
    if (is_array($customer)) {
        $name = trim((string)($customer['name'] ?? ''));
        $email = trim((string)($customer['email'] ?? ''));
        $phone = trim((string)($customer['phone'] ?? ''));
        $address = $customer['address'] ?? [];

        if ($name !== '') $customerParams['name'] = $name;
        if ($email !== '' && filter_var($email, FILTER_VALIDATE_EMAIL)) $customerParams['email'] = $email;
        if ($phone !== '') $customerParams['phone'] = $phone;

        if (is_array($address)) {
            $country = strtoupper(trim((string)($address['country'] ?? '')));
            $line1 = trim((string)($address['line1'] ?? ''));
            $postalCode = trim((string)($address['postal_code'] ?? ''));
            $city = trim((string)($address['city'] ?? ''));
            $state = trim((string)($address['state'] ?? ''));

            if ($country !== '' && $line1 !== '' && $postalCode !== '' && $city !== '') {
                $customerParams['address'] = [
                    'country' => $country,
                    'line1' => $line1,
                    'postal_code' => $postalCode,
                    'city' => $city,
                    'state' => $state,
                ];
            }
        }
    }

    $shippingZone = zoneForShipping(is_array($customer) ? $customer : null, $subtotalCents);
    if ($shippingZone === null) {
        http_response_code(400);
        echo json_encode(['error' => 'Dirección de envío no válida o no soportada.']);
        exit;
    }

    if ($shippingZone !== 'FREE' || $hasFixedApparelShipping) {
        // La nueva colección tiene un porte de 15 €; Superpibes mantiene sus 12 €.
        $hasNewCollection = false;
        foreach ($items as $shippingItem) {
            $shippingId = (string)($shippingItem['productId'] ?? '');
            if (!empty($catalog[$shippingId]['apparel_2026'])) { $hasNewCollection = true; break; }
        }
        $shippingAmount = $hasNewCollection ? 1500 : ($hasFixedApparelShipping ? 1200 : ($shippingRateByZone[$shippingZone] ?? 0));
        if ($shippingAmount > 0) {
            $lineItems[] = [
                'price_data' => [
                    'currency' => 'eur',
                    'product_data' => ['name' => 'Envío'],
                    'unit_amount' => $shippingAmount,
                ],
                'quantity' => 1,
            ];
        }
    }

    // Stripe limita cada valor de metadata a 500 caracteres y cada objeto a 50 claves.
    // Se guarda un registro JSON independiente por artículo, tanto en Checkout Session
    // como en PaymentIntent, evitando truncar el conjunto completo del carrito.
    if (count($configurationMetadata) > 40) {
        http_response_code(400);
        echo json_encode(['error' => 'El pedido supera el máximo de 40 líneas configurables. Divide el pedido para continuar.']);
        exit;
    }

    $orderMetadata = [
        'schema_version' => '2',
        'item_count' => (string)count($configurationMetadata),
        'customer_name' => $customerParams['name'] ?? '',
        'customer_phone' => $customerParams['phone'] ?? '',
        'shipping_country' => $customerParams['address']['country'] ?? '',
        'shipping_postal' => $customerParams['address']['postal_code'] ?? '',
        'shipping_city' => $customerParams['address']['city'] ?? '',
        'shipping_line1' => $customerParams['address']['line1'] ?? '',
        'shipping_state' => $customerParams['address']['state'] ?? '',
    ];

    foreach ($configurationMetadata as $index => $itemMetadata) {
        $encodedItem = json_encode($itemMetadata, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if ($encodedItem === false || strlen($encodedItem) > 500) {
            http_response_code(400);
            echo json_encode(['error' => 'La configuración de uno de los artículos es demasiado extensa.']);
            exit;
        }
        $orderMetadata['item_' . $index] = $encodedItem;
    }

    $checkoutSessionParams = [
        'mode' => 'payment',
        'line_items' => $lineItems,
        'allow_promotion_codes' => true,
        'success_url' => (string)$config['success_url'],
        'cancel_url' => (string)$config['cancel_url'],
        'customer_email' => $customerParams['email'] ?? null,
        'metadata' => $orderMetadata,
        'payment_intent_data' => ['metadata' => $orderMetadata],
    ];

    error_log('[Stripe Checkout] Creating session with allow_promotion_codes=' . ($checkoutSessionParams['allow_promotion_codes'] ? 'true' : 'false'));

    $session = \Stripe\Checkout\Session::create($checkoutSessionParams);

    error_log('[Stripe Checkout] Created session ' . $session->id . ' allow_promotion_codes=' . (($session->allow_promotion_codes ?? false) ? 'true' : 'false'));

    echo json_encode(['url' => $session->url]);
} catch (\Throwable $e) {
    error_log('[Stripe Checkout] ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'No se pudo iniciar Stripe Checkout. Inténtalo de nuevo en unos minutos.']);
}
