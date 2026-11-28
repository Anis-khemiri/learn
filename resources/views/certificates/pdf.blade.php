<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <title>{{ $certificate->serial_number }}</title>
    <style>
        @page { margin: 0; }
        body {
            font-family: xbriyaz, sans-serif;
            color: #1f2937;
            margin: 0;
            padding: 0;
        }
        .frame {
            position: absolute;
            top: 18mm;
            right: 18mm;
            bottom: 18mm;
            left: 18mm;
            border: 2mm solid #0f766e;
            border-radius: 6mm;
        }
        .inner {
            position: absolute;
            top: 24mm;
            right: 24mm;
            bottom: 24mm;
            left: 24mm;
            border: 0.5mm solid #d4a72c;
            border-radius: 4mm;
            padding: 12mm 18mm;
            text-align: center;
        }
        .bismillah { font-size: 15pt; color: #0f766e; margin-bottom: 4mm; }
        .brand { font-size: 12pt; letter-spacing: 1mm; color: #6b7280; }
        .title { font-size: 34pt; color: #0f766e; margin: 6mm 0 2mm; }
        .subtitle { font-size: 14pt; color: #6b7280; margin-bottom: 10mm; }
        .presented { font-size: 13pt; color: #374151; }
        .child { font-size: 30pt; color: #b45309; margin: 4mm 0; }
        .course { font-size: 18pt; color: #111827; margin: 4mm 0 8mm; }
        .meta { font-size: 10pt; color: #6b7280; margin-top: 6mm; }
        .serial { font-size: 11pt; color: #111827; }
        .verify { font-size: 8pt; color: #6b7280; direction: ltr; }
        .seal {
            display: inline-block;
            margin-top: 4mm;
            padding: 3mm 6mm;
            border: 0.4mm solid #d4a72c;
            border-radius: 3mm;
            font-size: 10pt;
            color: #92400e;
        }
    </style>
</head>
<body>
    <div class="frame">
        <div class="inner">
            <div class="bismillah">بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</div>
            <div class="brand">أَكَادِيمِيَّةُ الْمُسْلِمِ الصَّغِيرِ</div>

            <div class="title">شَهَادَةُ إِتْمَامٍ</div>
            <div class="subtitle">Certificate of Completion</div>

            <div class="presented">تُقَدَّمُ هَذِهِ الشَّهَادَةُ إِلَى</div>
            <div class="child">{{ $certificate->child_display_name }}</div>

            <div class="presented">لِإِتْمَامِهِ بِنَجَاحٍ كُورْسَ</div>
            <div class="course">{{ $certificate->course_title_ar }}</div>

            <div class="seal">أَحْسَنْتَ يَا بَطَلُ!</div>

            <div class="meta">
                <div>تَارِيخُ الْإِصْدَارِ: {{ $date }}</div>
                <div class="serial">رَقْمُ الشَّهَادَةِ: {{ $certificate->serial_number }}</div>
                <div class="verify">Verify: {{ $verifyUrl }}</div>
            </div>
        </div>
    </div>
</body>
</html>
