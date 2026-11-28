<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\Section;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class AdminSectionController extends Controller
{
    public function store(Request $request, Course $course): RedirectResponse
    {
        $this->authorize('update', $course);

        $data = $request->validate([
            'title_ar' => ['required', 'string', 'max:255'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_fr' => ['nullable', 'string', 'max:255'],
            'description_ar' => ['nullable', 'string', 'max:2000'],
        ]);

        $section = $course->sections()->create([
            'sort_order' => (int) $course->sections()->max('sort_order') + 1,
            'status' => 'draft',
        ]);

        foreach (['ar' => $data['title_ar'], 'en' => $data['title_en'], 'fr' => $data['title_fr'] ?? null] as $locale => $title) {
            if (blank($title)) {
                continue;
            }

            $section->translations()->create([
                'locale' => $locale,
                'title' => $title,
                'description' => $locale === 'ar' ? ($data['description_ar'] ?? null) : null,
            ]);
        }

        return back()->with('success', __('Section added.'));
    }

    public function update(Request $request, Section $section): RedirectResponse
    {
        $this->authorize('update', $section->course);

        $data = $request->validate([
            'title_ar' => ['required', 'string', 'max:255'],
            'title_en' => ['required', 'string', 'max:255'],
            'title_fr' => ['nullable', 'string', 'max:255'],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ]);

        $section->update(['sort_order' => $data['sort_order'] ?? $section->sort_order]);

        foreach (['ar' => $data['title_ar'], 'en' => $data['title_en'], 'fr' => $data['title_fr'] ?? null] as $locale => $title) {
            if (blank($title)) {
                continue;
            }

            $section->translations()->updateOrCreate(['locale' => $locale], ['title' => $title]);
        }

        return back()->with('success', __('Section saved.'));
    }

    public function destroy(Section $section): RedirectResponse
    {
        $this->authorize('update', $section->course);

        abort_if($section->lessons()->exists(), 422, __('Move or delete the lessons in this section first.'));

        $section->delete();

        return back()->with('success', __('Section deleted.'));
    }
}
