<!DOCTYPE html>

<html lang="id">

<head>
    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1.0" name="viewport" />
    <title>Under Maintenance - Gelis Mobile App</title>
    <link rel="shortcut icon"
        href="https://icons.iconarchive.com/icons/bootstrap/bootstrap/128/Bootstrap-journal-code-icon.png">
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <link href="https://fonts.googleapis.com" rel="preconnect" />
    <link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect" />
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&amp;display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@700&amp;display=swap" rel="stylesheet" />
    <link
        href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap"
        rel="stylesheet" />
    <script id="tailwind-config">
        tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    "colors": {
                        "accent-teal": "#26a69a",
                        "accent-yellow": "#ffca28",
                        "error": "#ba1a1a",
                        "on-secondary-fixed": "#251a00",
                        "on-surface": "#0b1c30",
                        "secondary-container": "#fdc425",
                        "surface-dim": "#cbdbf5",
                        "on-secondary": "#ffffff",
                        "on-primary": "#ffffff",
                        "secondary-fixed-dim": "#f7be1d",
                        "surface-container-highest": "#d3e4fe",
                        "on-tertiary": "#ffffff",
                        "secondary-fixed": "#ffdf9a",
                        "on-tertiary-fixed-variant": "#3f484d",
                        "on-tertiary-fixed": "#141d21",
                        "inverse-surface": "#213145",
                        "outline-variant": "#c4c5d5",
                        "surface-container-high": "#dce9ff",
                        "on-secondary-fixed-variant": "#5a4300",
                        "primary-fixed": "#dde1ff",
                        "on-primary-fixed-variant": "#173bab",
                        "on-tertiary-container": "#b3bcc2",
                        "background": "#ffffff",
                        "surface": "#ffffff",
                        "error-container": "#ffdad6",
                        "surface-container": "#f0f9ff",
                        "on-error": "#ffffff",
                        "primary-container": "#1e40af",
                        "tertiary-fixed-dim": "#bfc8ce",
                        "tertiary": "#2d363a",
                        "surface-container-low": "#eff4ff",
                        "inverse-on-surface": "#eaf1ff",
                        "tertiary-container": "#434c51",
                        "on-surface-variant": "#444653",
                        "surface-tint": "#3755c3",
                        "tertiary-fixed": "#dbe4ea",
                        "on-secondary-container": "#6d5200",
                        "on-background": "#0b1c30",
                        "surface-variant": "#d3e4fe",
                        "primary-fixed-dim": "#b8c4ff",
                        "on-error-container": "#93000a",
                        "primary": "#00288e",
                        "secondary": "#785a00",
                        "on-primary-fixed": "#001453",
                        "on-primary-container": "#a8b8ff",
                        "inverse-primary": "#b8c4ff",
                        "outline": "#757684",
                        "surface-container-lowest": "#ffffff",
                        "surface-bright": "#f8f9ff"
                    },
                    "borderRadius": {
                        "DEFAULT": "0.125rem",
                        "lg": "0.25rem",
                        "xl": "0.5rem",
                        "full": "0.75rem"
                    },
                    "spacing": {
                        "stack-lg": "64px",
                        "base": "8px",
                        "container-max": "800px",
                        "stack-sm": "16px",
                        "stack-md": "32px",
                        "gutter": "24px"
                    },
                    "fontFamily": {
                        "label-caps": ["Inter"],
                        "headline-lg": ["'Roboto Slab'", "serif"],
                        "headline-lg-mobile": ["'Roboto Slab'", "serif"],
                        "headline-display": ["'Roboto Slab'", "serif"],
                        "body-md": ["Inter"]
                    },
                    "fontSize": {
                        "label-caps": ["12px", { "lineHeight": "16px", "letterSpacing": "0.05em", "fontWeight": "600" }],
                        "headline-lg": ["36px", { "lineHeight": "44px", "letterSpacing": "0.02em", "fontWeight": "700" }],
                        "headline-lg-mobile": ["28px", { "lineHeight": "36px", "fontWeight": "700" }],
                        "headline-display": ["48px", { "lineHeight": "56px", "letterSpacing": "-0.02em", "fontWeight": "700" }],
                        "body-md": ["16px", { "lineHeight": "24px", "fontWeight": "400" }]
                    },
                    "animation": {
                        'float': 'float 4s ease-in-out infinite',
                        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                        'crane-move': 'craneMove 6s ease-in-out infinite alternate',
                        'ladder-shift': 'ladderShift 4s ease-in-out infinite alternate',
                        'gear-spin': 'gearSpin 8s linear infinite',
                    },
                    "keyframes": {
                        float: {
                            '0%, 100%': { transform: 'translateY(0)' },
                            '50%': { transform: 'translateY(-10px)' },
                        },
                        craneMove: {
                            '0%': { transform: 'translateX(-5px) rotate(-2deg)' },
                            '100%': { transform: 'translateX(5px) rotate(2deg)' }
                        },
                        ladderShift: {
                            '0%': { transform: 'translateY(0) skewX(0deg)' },
                            '100%': { transform: 'translateY(-3px) skewX(1deg)' }
                        },
                        gearSpin: {
                            '0%': { transform: 'rotate(0deg)' },
                            '100%': { transform: 'rotate(360deg)' }
                        }
                    }
                }
            }
        }
    </script>
    <style>
        body {
            background-color: #ffffff;
            min-height: 100vh;
        }

        .isometric-illustration {
            position: relative;
            width: 100%;
            height: 400px;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .isometric-svg {
            width: 100%;
            max-width: 600px;
            height: auto;
        }

        .iso-line {
            fill: none;
            stroke: var(--tw-colors-accent-teal);
            stroke-width: 2;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        .iso-fill-yellow {
            fill: var(--tw-colors-accent-yellow);
        }

        .iso-fill-teal {
            fill: var(--tw-colors-accent-teal);
        }

        .iso-fill-teal-light {
            fill: var(--tw-colors-accent-teal);
            opacity: 0.1;
        }

        .crane-hook {
            transform-origin: top center;
        }
    </style>
</head>

<body class="flex flex-col text-on-surface antialiased relative overflow-hidden">
    <!-- TopAppBar -->
    <header class="w-full pt-8 bg-transparent flat no shadows z-10 relative">
        <div class="flex justify-center items-center w-full max-w-7xl mx-auto px-gutter">
        </div>
    </header>
    <!-- Main Content -->
    <main class="flex-grow flex items-center justify-center p-gutter z-10 relative w-full">
        <div class="w-full max-w-6xl flex flex-col lg:flex-row items-center justify-between gap-12 relative p-stack-md">
            <!-- Text Content -->
            <div class="flex-1 text-center lg:text-left flex flex-col items-center lg:items-start z-10">
                <h2
                    class="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-accent-teal mb-2 uppercase tracking-wide">
                    Sedang Pemeliharaan
                </h2>
                <p class="font-body-md text-body-md text-on-surface-variant max-w-[480px] mb-stack-md">
                    Kami sedang memperbarui sistem untuk layanan yang lebih baik. Harap tunggu sebentar.
                </p>
            </div>
            <!-- Isometric Illustration -->
            <div class="flex-1 w-full max-w-[600px] z-10">
                <div class="isometric-illustration"><img alt="Detailed isometric digital construction illustration"
                        class="isometric-svg animate-float w-full h-auto object-contain"
                        src="https://lh3.googleusercontent.com/aida-public/AB6AXuCiwPXuu3SDwkJhnUz8uqTn2CwnMe01NAGc7WYDdYEUU9bGs6SS-fSI7ECpcjb0MQDcOwJcqQpF3pLZ5hSdvvCxuopRjD5d_BVAr0lOayafyT6FLf0agiIUEhtGalU9TsOqcDr1huOkS27SeuI38D2gTcayAytLif9vq1jH0ZsuCPipifN2L4S_J0JBhq9o2TbMLKd3mc0dPF5qfJ4_mc-tijaAoIJkquLZkpV81kGZr4A6pUvydsA" />
                </div>
            </div>
        </div>
    </main>
    <!-- Footer -->
    <footer class="w-full pb-8 bg-transparent flat no shadows z-10 relative mt-auto">
        <div
            class="flex flex-col md:flex-row justify-center items-center gap-stack-sm w-full max-w-7xl mx-auto px-gutter text-center">
            <span class="font-label-caps text-label-caps text-on-surface-variant">© 2026 Gelis.app. All rights
                reserved.</span>
            <nav class="flex gap-4">
            </nav>
        </div>
    </footer>
</body>

</html>