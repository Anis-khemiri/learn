<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Post;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function __invoke(): Response
    {
        $urls = collect([
            ['loc' => route('home'), 'priority' => '1.0'],
            ['loc' => route('courses.index'), 'priority' => '0.9'],
            ['loc' => route('pricing'), 'priority' => '0.8'],
            ['loc' => route('about'), 'priority' => '0.6'],
            ['loc' => route('method'), 'priority' => '0.6'],
            ['loc' => route('faq'), 'priority' => '0.5'],
            ['loc' => route('blog.index'), 'priority' => '0.6'],
            ['loc' => route('contact'), 'priority' => '0.5'],
            ['loc' => route('legal.privacy'), 'priority' => '0.3'],
            ['loc' => route('legal.terms'), 'priority' => '0.3'],
            ['loc' => route('legal.refunds'), 'priority' => '0.3'],
        ]);

        Course::query()->published()->get(['slug'])->each(function (Course $course) use ($urls) {
            $urls->push(['loc' => route('courses.show', $course), 'priority' => '0.8']);
        });

        Post::query()->published()->get(['slug'])->each(function (Post $post) use ($urls) {
            $urls->push(['loc' => route('blog.show', $post), 'priority' => '0.5']);
        });

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n";
        $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'."\n";

        foreach ($urls as $url) {
            $xml .= '  <url><loc>'.e($url['loc']).'</loc><priority>'.$url['priority'].'</priority></url>'."\n";
        }

        $xml .= '</urlset>';

        return response($xml, 200, ['Content-Type' => 'application/xml']);
    }
}
