<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use Inertia\Inertia;
use Inertia\Response;

class LegalController extends Controller
{
    public function privacy(): Response
    {
        return Inertia::render('public/legal/privacy');
    }

    public function terms(): Response
    {
        return Inertia::render('public/legal/terms');
    }

    public function refunds(): Response
    {
        return Inertia::render('public/legal/refunds');
    }
}
