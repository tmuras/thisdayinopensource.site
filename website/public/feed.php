<?php
// RSS feed with the last seven days (UTC) that have events. The build writes feed-days.json.
declare(strict_types=1);

const SITE = 'https://thisdayinopensource.site';

$days = json_decode((string) file_get_contents(__DIR__ . '/feed-days.json'), true, 16, JSON_THROW_ON_ERROR);
$x = static fn (string $s): string => htmlspecialchars($s, ENT_XML1 | ENT_QUOTES, 'UTF-8');
$today = new DateTimeImmutable('today', new DateTimeZone('UTC'));

header('Content-Type: application/rss+xml; charset=utf-8');
header('Cache-Control: public, max-age=3600');
echo '<?xml version="1.0" encoding="UTF-8"?>', "\n";
echo '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>', "\n";
echo '<title>This day in open source</title><link>', SITE, '/</link>', "\n";
echo '<description>Open source history for each day.</description><language>en</language>', "\n";
echo '<atom:link href="', SITE, '/feed.php" rel="self" type="application/rss+xml"/>', "\n";
for ($i = 0; $i < 7; $i++) {
    $date = $today->modify("-$i days");
    $key = $date->format('m-d');
    if (!isset($days[$key])) {
        continue;
    }
    echo '<item><title>', $x($days[$key]['title']), '</title>',
        '<link>', SITE, '/', $key, '/</link>',
        // The year keeps the entry new when the day comes round again.
        '<guid isPermaLink="false">', SITE, '/', $key, '/', $date->format('Y'), '</guid>',
        '<pubDate>', $date->format(DATE_RSS), '</pubDate>',
        '<description>', $x($days[$key]['html']), '</description></item>', "\n";
}
echo "</channel></rss>\n";
