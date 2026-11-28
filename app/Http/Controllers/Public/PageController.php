<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Faq;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function about(): Response
    {
        return Inertia::render('public/about');
    }

    public function method(): Response
    {
        return Inertia::render('public/method');
    }

    public function faq(): Response
    {
        $locale = app()->getLocale();

        $faqs = Faq::query()
            ->active()
            ->with('translations')
            ->get()
            ->groupBy('category')
            ->map(fn ($group) => $group->map(fn (Faq $faq) => [
                'question' => $faq->translation($locale)?->question,
                'answer' => $faq->translation($locale)?->answer,
            ])->values());

        return Inertia::render('public/faq', ['faqs' => $faqs]);
    }
}
