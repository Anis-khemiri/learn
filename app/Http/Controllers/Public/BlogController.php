<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Post;
use Inertia\Inertia;
use Inertia\Response;

class BlogController extends Controller
{
    public function index(): Response
    {
        $locale = app()->getLocale();

        $posts = Post::query()
            ->published()
            ->with('translations')
            ->latest('published_at')
            ->paginate(9);

        return Inertia::render('public/blog/index', [
            'posts' => $posts->through(fn (Post $post) => [
                'slug' => $post->slug,
                'title' => $post->translation($locale)?->title,
                'excerpt' => $post->translation($locale)?->excerpt,
                'published_at' => $post->published_at?->toDateString(),
                'cover' => $post->cover_path,
            ]),
        ]);
    }

    public function show(Post $post): Response
    {
        abort_unless($post->status === 'published', 404);

        $locale = app()->getLocale();
        $translation = $post->translation($locale);

        return Inertia::render('public/blog/show', [
            'post' => [
                'slug' => $post->slug,
                'title' => $translation?->title,
                'excerpt' => $translation?->excerpt,
                'body' => $translation?->body,
                'published_at' => $post->published_at?->toDateString(),
                'cover' => $post->cover_path,
            ],
        ]);
    }
}
