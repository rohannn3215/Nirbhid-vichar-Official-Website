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
$imageUrl = htmlspecialchars($article && !empty($article['image_url']) ? $article['image_url'] : $defaultLogo);
$canonicalUrl = $id ? "$baseUrl/article/$id" : $baseUrl;

// Detect crawler vs human browser
$userAgent = strtolower($_SERVER['HTTP_USER_AGENT'] ?? '');
$isCrawler = preg_match('/(whatsapp|facebookexternalhit|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|bingbot|googlebot)/i', $userAgent);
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

    <?php if (!$isCrawler): ?>
    <script>
      // Load human browser SPA
      window.location.replace("<?php echo $canonicalUrl; ?>");
    </script>
    <?php endif; ?>
  </head>
  <body>
    <h1><?php echo $title; ?></h1>
    <p><?php echo $description; ?></p>
    <img src="<?php echo $imageUrl; ?>" alt="<?php echo $title; ?>" />
  </body>
</html>
