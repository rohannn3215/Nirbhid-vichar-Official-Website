<?php
$supabaseUrl = "https://xsbarbrqvqkwxkyqeyuh.supabase.co";
$supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzYmFyYnJxdnFrd3hreXFleXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1Njg2MDgsImV4cCI6MjA5OTE0NDYwOH0.oNq-r7WjNk0n4vZ1UBrnPB9ie7P4CWjJYyZNxN0FoeU";
$siteName = "निर्भीड विचार";
$baseUrl = "https://nirbhidvichar.com";
$defaultLogo = "$baseUrl/images/logo.png";

$id = isset($_GET['id']) ? preg_replace('/[^a-zA-Z0-9\-]/', '', $_GET['id']) : '';

$article = null;
if (!empty($id)) {
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, "$supabaseUrl/rest/v1/articles?id=eq.$id&select=id,title,excerpt,content,image_url");
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "apikey: $supabaseAnonKey",
        "Authorization: Bearer $supabaseAnonKey"
    ]);
    $res = curl_exec($ch);
    curl_close($ch);
    if ($res) {
        $data = json_decode($res, true);
        if (is_array($data) && count($data) > 0) {
            $article = $data[0];
        }
    }
}

$title = $article ? htmlspecialchars($article['title'] . " | " . $siteName) : "Latest Marathi News | " . $siteName;
$descText = $article ? ($article['excerpt'] ? $article['excerpt'] : strip_tags($article['content'])) : "महाराष्ट्रातील अग्रगण्य मराठी बातम्या वेबसाइट.";
$description = htmlspecialchars(mb_substr($descText, 0, 200));

$rawImage = $article && !empty($article['image_url']) ? $article['image_url'] : $defaultLogo;
if (!empty($rawImage) && strpos($rawImage, 'http') !== 0) {
    $rawImage = $baseUrl . (strpos($rawImage, '/') === 0 ? '' : '/') . $rawImage;
}
$imageUrl = htmlspecialchars($rawImage);
$canonicalUrl = $id ? "$baseUrl/article/$id" : $baseUrl;

// Detect crawler vs human browser
$userAgent = $_SERVER['HTTP_USER_AGENT'] ?? '';

function isSocialCrawler($ua) {
    if (empty($ua)) return false;
    // Explicit crawlers
    if (preg_match('/(facebookexternalhit|whatsapp|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|pinterest|googlebot|bingbot|yandex|baiduspider|duckduckbot|w3c_validator)/i', $ua)) {
        return true;
    }
    // Real mobile/desktop browser sends Mozilla/5.0 + AppleWebKit/Chrome/Safari
    if (preg_match('/mozilla/i', $ua) && preg_match('/(applewebkit|chrome|safari|firefox|edge)/i', $ua)) {
        return false;
    }
    return true;
}

$isCrawler = isSocialCrawler($userAgent);

// If human browser (human user on mobile or desktop), serve index.html directly so React SPA loads on /article/:id cleanly!
if (!$isCrawler) {
    if (file_exists(__DIR__ . '/index.html')) {
        header('Content-Type: text/html; charset=utf-8');
        echo file_get_contents(__DIR__ . '/index.html');
        exit;
    } else {
        header("Location: $baseUrl/#/article/$id", true, 302);
        exit;
    }
}
?>
<!doctype html>
<html lang="mr" dir="ltr">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title><?php echo $title; ?></title>
    <meta name="description" content="<?php echo $description; ?>" />
    <link rel="canonical" href="<?php echo $canonicalUrl; ?>" />

    <!-- Open Graph for WhatsApp & Facebook -->
    <meta property="og:type" content="<?php echo $article ? 'article' : 'website'; ?>" />
    <meta property="og:site_name" content="<?php echo htmlspecialchars($siteName); ?>" />
    <meta property="og:title" content="<?php echo $title; ?>" />
    <meta property="og:description" content="<?php echo $description; ?>" />
    <meta property="og:url" content="<?php echo $canonicalUrl; ?>" />
    <meta property="og:image" content="<?php echo $imageUrl; ?>" />
    <meta property="og:image:secure_url" content="<?php echo $imageUrl; ?>" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:locale" content="mr_IN" />

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="<?php echo $title; ?>" />
    <meta name="twitter:description" content="<?php echo $description; ?>" />
    <meta name="twitter:image" content="<?php echo $imageUrl; ?>" />

    <script>
      if (typeof window !== 'undefined') {
        window.location.replace("<?php echo "$baseUrl/#/article/$id"; ?>");
      }
    </script>
  </head>
  <body>
    <h1><?php echo $title; ?></h1>
    <p><?php echo $description; ?></p>
    <img src="<?php echo $imageUrl; ?>" alt="<?php echo $title; ?>" />
  </body>
</html>
