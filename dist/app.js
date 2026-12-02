
        // 1. Menú móvil responsivo
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const mobileMenu = document.getElementById('mobileMenu');
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
            mobileMenuBtn.setAttribute('aria-expanded', String(!mobileMenu.classList.contains('hidden')));
        });
        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => { mobileMenu.classList.add('hidden'); mobileMenuBtn.setAttribute('aria-expanded','false'); });
        });

        // 2. Reloj de cámara de vigilancia en tiempo real
        function updateCCTVClock() {
            const clockEl = document.getElementById('liveClock');
            if (!clockEl) return;
            const now = new Date();
            const pad = n => String(n).padStart(2, '0');
            const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
            clockEl.textContent = `2024-10-28 // LIVE ${timeStr}`;
        }
        setInterval(updateCCTVClock, 1000);
        updateCCTVClock();

        // 3. Sistema de notificaciones estilo terminal (sin alert)
        let toastTimeout;
        function showToast(title, message) {
            const toast = document.getElementById('systemToast');
            document.getElementById('toastTitle').textContent = title;
            document.getElementById('toastMessage').textContent = message;
            toast.classList.remove('hidden');
            clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => {
                toast.classList.add('hidden');
            }, 4000);
        }

        // 4. Control del Reproductor Audiovisual Central (Cortometraje vs Tráiler Teaser)
        let currentVideoMode = 'corto';
        let currentSceneIdx = 0;

        const videoScripts = {
            corto: [
                {
                    time: '[00:00:14] REGISTRO CCTV — PABELLÓN UNIVERSITARIO',
                    text: '"Elena ingresa al pasillo central tras salir del área restringida. Las cámaras captan una alteración severa en su conducta y mirada perdida."',
                    progress: '25%'
                },
                {
                    time: '[00:01:42] DETONANTE DEL CASO',
                    text: '"Sin mediar palabra, Elena protagoniza un violento ataque contra sus compañeros. Las puertas del pabellón se bloquean automáticamente."',
                    progress: '50%'
                },
                {
                    time: '[00:02:55] INTERFERENCIA VHS // CÓDIGO HALLADO',
                    text: '"Entre sus pertenencias y los registros médicos del campus aparece repetida una misma sigla: EXPERIMENTO ID-99X."',
                    progress: '75%'
                },
                {
                    time: '[00:03:17] FIN DE LA CINTA RECUPERADA',
                    text: '"¿Qué ocurrió realmente con Elena? La investigación continúa en TikTok con el teléfono encontrado y en el Podcast oficial."',
                    progress: '100%'
                }
            ],
            teaser: [
                {
                    time: '[D-3] TRÁILER TEASER OFICIAL — ARCHIVO FILTRADO',
                    text: '"Un experimento silencioso dentro de la universidad. Una estudiante alterada. Y un expediente que intentaron borrar."',
                    progress: '50%'
                },
                {
                    time: '[D-3] EL EXPEDIENTE SIGUE ABIERTO',
                    text: '"Cada pista conecta una plataforma. Mira el cortometraje completo y reconstruye la verdad del ID-99X."',
                    progress: '100%'
                }
            ]
        };

        function switchVideoMode(mode) {
            currentVideoMode = mode;
            const btnCorto = document.getElementById('btnModeCorto');
            const btnTeaser = document.getElementById('btnModeTeaser');
            const stageTitle = document.getElementById('stageTitle');
            const stageSubtitle = document.getElementById('stageSubtitle');
            const headerLabel = document.getElementById('videoHeaderLabel');

            stopSimulatedPlayback();

            if (mode === 'corto') {
                btnCorto.className = 'px-4 py-2 rounded text-xs font-bold uppercase tracking-wider bg-alertRed text-white border border-bloodRed transition';
                btnTeaser.className = 'px-4 py-2 rounded text-xs font-bold uppercase tracking-wider bg-zinc-900 text-zinc-300 border border-zinc-700 hover:text-white transition';
                stageTitle.textContent = 'EXPEDIENTE ID-99X';
                stageSubtitle.textContent = 'Cortometraje principal: El caso de Elena y el experimento de control social.';
                headerLabel.innerHTML = '<i class="fa-brands fa-youtube text-bloodRed mr-2"></i>El Expediente Negro: El misterio del experimento ID-99X | Cortometraje de terror';
            } else {
                btnTeaser.className = 'px-4 py-2 rounded text-xs font-bold uppercase tracking-wider bg-alertRed text-white border border-bloodRed transition';
                btnCorto.className = 'px-4 py-2 rounded text-xs font-bold uppercase tracking-wider bg-zinc-900 text-zinc-300 border border-zinc-700 hover:text-white transition';
                stageTitle.textContent = 'TRÁILER TEASER // D-3';
                stageSubtitle.textContent = 'Avance promocional previo al lanzamiento: fragmentos de cámaras de seguridad.';
                headerLabel.innerHTML = '<i class="fa-brands fa-youtube text-bloodRed mr-2"></i>TRÁILER OFICIAL | El Expediente Negro (Experimento ID-99X)';
            }
        }

        function toggleSimulatedPlayback() {
            document.getElementById('videoThumbnailOverlay').classList.add('hidden');
            document.getElementById('videoActivePlayer').classList.remove('hidden');
            currentSceneIdx = 0;
            renderScene();
        }

        function stopSimulatedPlayback() {
            document.getElementById('videoActivePlayer').classList.add('hidden');
            document.getElementById('videoThumbnailOverlay').classList.remove('hidden');
        }

        function renderScene() {
            const scenes = videoScripts[currentVideoMode];
            const scene = scenes[currentSceneIdx];
            document.getElementById('seqTimestamp').textContent = scene.time;
            document.getElementById('seqNarration').textContent = scene.text;
            document.getElementById('videoProgressBar').style.width = scene.progress;
            document.getElementById('sceneCounter').textContent = `Secuencia ${currentSceneIdx + 1} de ${scenes.length} — Visor Interactivo`;
        }

        function nextScene() {
            const scenes = videoScripts[currentVideoMode];
            currentSceneIdx = (currentSceneIdx + 1) % scenes.length;
            renderScene();
        }

        function prevScene() {
            const scenes = videoScripts[currentVideoMode];
            currentSceneIdx = (currentSceneIdx - 1 + scenes.length) % scenes.length;
            renderScene();
        }

        // 5. Filtro de Microcontenidos E3 (Todos / TikTok / Podcast)
        function filterEvidence(platform) {
            const cards = document.querySelectorAll('.evidence-card');
            const tabs = document.querySelectorAll('.evidence-tab');

            tabs.forEach(t => {
                t.className = 'evidence-tab px-4 py-2 rounded text-xs font-bold uppercase tracking-wider bg-zinc-900 text-zinc-300 border border-zinc-700 hover:text-white transition';
            });

            const activeTab = document.getElementById(`tab-${platform}`);
            if (activeTab) {
                activeTab.className = 'evidence-tab px-4 py-2 rounded text-xs font-bold uppercase tracking-wider bg-paper text-black transition';
            }

            cards.forEach(card => {
                if (platform === 'all' || card.dataset.platform === platform) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        }

        // 6. Simulador de Audio Clandestino de Alberto Vega (TikTok)
        let isVegaPlaying = false;
        function toggleVegaAudio() {
            isVegaPlaying = !isVegaPlaying;
            const btn = document.getElementById('vegaPlayBtn');
            const wave = document.getElementById('vegaWave');
            if (isVegaPlaying) {
                btn.innerHTML = '<i class="fa-solid fa-pause"></i>';
                wave.classList.add('playing');
                showToast('VISUALIZACIÓN DE LA GRABACIÓN', 'Simulación sin audio. Lee la transcripción recuperada de Alberto Vega.');
            } else {
                btn.innerHTML = '<i class="fa-solid fa-play"></i>';
                wave.classList.remove('playing');
            }
        }

        // 7. Simulador de Episodios de Podcast (Spotify)
        const podcastStates = { ep1: false, ep2: false };
        function togglePodcastPlay(epId) {
            podcastStates[epId] = !podcastStates[epId];
            const btn = document.getElementById(`podBtn-${epId}`);
            const bar = document.getElementById(`podBar-${epId}`);
            if (podcastStates[epId]) {
                btn.innerHTML = '<i class="fa-solid fa-pause text-xs"></i>';
                bar.style.width = '78%';
                showToast('VISTA PREVIA DEL PODCAST', 'Simulación sin audio. Abre la carpeta de Drive para consultar los episodios.');
            } else {
                btn.innerHTML = '<i class="fa-solid fa-play text-xs ml-0.5"></i>';
                bar.style.width = epId === 'ep1' ? '33%' : '20%';
            }
        }

        // 8. Tablero Interactivo de Cruce de Pistas
        const selectedClues = new Set();
        function toggleClue(clueId, btnEl) {
            const icon = btnEl.querySelector('.node-icon');
            if (selectedClues.has(clueId)) {
                selectedClues.delete(clueId);
                btnEl.classList.remove('border-bloodRed', 'bg-alertRed/15');
                btnEl.classList.add('border-zinc-700', 'bg-abyss');
                icon.className = 'fa-regular fa-square-check text-zinc-500 node-icon';
            } else {
                selectedClues.add(clueId);
                btnEl.classList.remove('border-zinc-700', 'bg-abyss');
                btnEl.classList.add('border-bloodRed', 'bg-alertRed/15');
                icon.className = 'fa-solid fa-square-check text-bloodRed node-icon';
            }

            const count = selectedClues.size;
            document.getElementById('clueCounterBadge').textContent = `${count} / 4 conectadas`;

            const secretBox = document.getElementById('secretUnlockedBox');
            if (count === 4) {
                secretBox.classList.remove('hidden');
                showToast('EXPEDIENTE DESBLOQUEADO', 'Has conectado las 4 evidencias transmedia del caso ID-99X.');
            } else {
                secretBox.classList.add('hidden');
            }
        }

        // 9. Muro de Teorías del Investigador con persistencia local
        const theoryForm = document.getElementById('theoryForm');
        const theoriesList = document.getElementById('theoriesList');

        function loadSavedTheories() {
            try {
                const saved = JSON.parse(localStorage.getItem('expediente_negro_theories') || '[]');
                if (Array.isArray(saved)) saved.filter(item => item && ['alias','platform','text'].every(k => typeof item[k] === 'string')).forEach(item => appendTheoryCard(item.alias, item.platform, item.text));
            } catch (e) {
                // Fallback silencioso si el almacenamiento está restringido
            }
        }

        function appendTheoryCard(alias, platform, text) {
            const div = document.createElement('div');
            div.className = 'bg-abyss border-l-2 border-bloodRed border-y border-r border-zinc-800 p-3.5 rounded text-xs';
            div.innerHTML = `
                <div class="flex justify-between items-center text-[11px] mb-1">
                    <span class="font-bold text-paper">@${escapeHTML(alias)}</span>
                    <span class="text-bloodRed">${escapeHTML(platform)}</span>
                </div>
                <p class="text-zinc-300">${escapeHTML(text)}</p>
            `;
            theoriesList.prepend(div);
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.textContent = 'Eliminar mi teoría';
            remove.className = 'text-zinc-400 underline mt-3';
            remove.setAttribute('aria-label', `Eliminar teoría de ${alias}`);
            remove.addEventListener('click', () => {
                try {
                    const saved = JSON.parse(localStorage.getItem('expediente_negro_theories') || '[]');
                    if (Array.isArray(saved)) localStorage.setItem('expediente_negro_theories', JSON.stringify(saved.filter(item => !(item.alias === alias && item.platform === platform && item.text === text))));
                    div.remove();
                    showToast('TEORÍA ELIMINADA', 'Se retiró esta hipótesis de tu bitácora local.');
                } catch { showToast('NO SE PUDO ELIMINAR', 'El navegador no permitió actualizar el almacenamiento.'); }
            });
            div.append(remove);
        }

        function escapeHTML(str) {
            return str.replace(/[&<>"']/g, m => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            })[m]);
        }

        theoryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const alias = document.getElementById('investigatorAlias').value.trim();
            const platform = document.getElementById('theoryPlatform').value;
            const text = document.getElementById('theoryText').value.trim();

            if (!alias || !text) return;

            appendTheoryCard(alias, platform, text);

            let persisted = false;
            try {
                let saved = JSON.parse(localStorage.getItem('expediente_negro_theories') || '[]');
                if (!Array.isArray(saved)) saved = [];
                saved.push({ alias, platform, text });
                localStorage.setItem('expediente_negro_theories', JSON.stringify(saved));
                persisted = true;
            } catch (err) {}

            theoryForm.reset();
            showToast('TEORÍA REGISTRADA', persisted ? 'Guardada en este navegador; no se publica para otros visitantes.' : 'Añadida para esta sesión. El navegador no permitió guardarla.');
        });

        loadSavedTheories();
    
function renderFollowCase() {
    let followed = false;
    try { followed = localStorage.getItem('expediente_follow') === 'true'; } catch {}
    const button = document.getElementById('followCase');
    button.setAttribute('aria-pressed', String(followed));
    button.innerHTML = '<i class="fa-solid fa-bell text-bloodRed"></i> ' + (followed ? 'Caso guardado' : 'Seguir Caso');
}
function toggleFollowCase() {
    try {
        const next = localStorage.getItem('expediente_follow') !== 'true';
        localStorage.setItem('expediente_follow', String(next));
        renderFollowCase();
        showToast(next ? 'CASO GUARDADO' : 'SEGUIMIENTO RETIRADO', 'Preferencia local de este navegador. No se envían notificaciones.');
    } catch { showToast('ALMACENAMIENTO NO DISPONIBLE', 'Este navegador no permite guardar el seguimiento.'); }
}
renderFollowCase();
document.querySelectorAll('.redacted').forEach(el => {
    el.setAttribute('role','button'); el.setAttribute('tabindex','0');
    el.setAttribute('aria-label','Desclasificar texto oculto');
    el.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); el.click(); } });
});

// Open the complete dossier from every editorial entry point.
document.querySelectorAll('a[href="#caso-completo"]').forEach(link => link.addEventListener('click', () => {
    document.getElementById('caso-completo').open = true;
}));
if (location.hash === '#caso-completo') document.getElementById('caso-completo').open = true;
