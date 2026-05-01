/**
 * ZarateAutos - Global Hybrid Logic
 * V-PREMIUM: Pill Filters, Result Counter & Exact Card Sync
 */

window.ui = {
    filters: { make: 'ALL', model: 'ALL', price: 999999999, condition: 'ALL', trans: 'ALL', type: 'ALL', fuel: 'ALL', year: 'ALL' },
    agencyId: new URLSearchParams(window.location.search).get('agency') || null,
    agencyData: null,
    usdToArs: 1200,

    // ============================================
    // CONFIGURACIÓN GLOBAL DE PUBLICIDADES
    // ============================================
    adsConfig: {
        frecuencia: 6, // <--- CAMBIA ESTE NÚMERO: Muestra 1 publicidad cada X vehículos
    },

    formatCurrency: (val, currency = 'ARS') => {
        if (currency === 'USD') {
            return 'u$s ' + new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(val);
        }
        return '$' + new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 }).format(val);
    },

    initMicrosite: async () => {
        if (!ui.agencyId) return;
        try {
            const res = await fetch(`/api/public/agency/${ui.agencyId}`);
            if (!res.ok) return;
            ui.agencyData = await res.json();
            const hero = document.getElementById('agency-hero');
            if (hero) hero.classList.remove('hidden');
            const searchTitle = document.getElementById('microsite-search-title');
            if (searchTitle) searchTitle.classList.remove('hidden');
            if (document.getElementById('agency-name')) document.getElementById('agency-name').innerText = ui.agencyData.Name;
            if (document.getElementById('agency-about')) document.getElementById('agency-about').innerText = ui.agencyData.AboutText || 'Bienvenidos a nuestro showroom oficial.';
            if (document.getElementById('agency-location-text')) document.getElementById('agency-location-text').innerText = ui.agencyData.Location || 'Zárate, Buenos Aires';
            if (ui.agencyData.ContactPhone) {
                const waLink = document.getElementById('agency-whatsapp');
                if (waLink) {
                    waLink.href = `https://wa.me/${ui.agencyData.ContactPhone.replace(/\D/g, '')}`;
                    waLink.onclick = () => ui.trackInteraction(null, 'AGENCY_WHATSAPP');
                }
            }
            if (ui.agencyData.LogoUrl && document.getElementById('agency-logo-container')) {
                document.getElementById('agency-logo-container').innerHTML = `<img src="${ui.agencyData.LogoUrl}" class="w-full h-full object-contain">`;
            }
            if (ui.agencyData.BrandColorPrimary) document.documentElement.style.setProperty('--primary', ui.agencyData.BrandColorPrimary);
            if (ui.agencyData.BrandColorSecondary) document.documentElement.style.setProperty('--secondary', ui.agencyData.BrandColorSecondary);
            document.title = `${ui.agencyData.Name} | Zárate Autos`;
            ui.trackInteraction(null, 'VIEW_INVENTORY');
        } catch (e) { console.error("Error cargando micrositio:", e); }
    },

    updateYear: (val) => { ui.filters.year = val || 'ALL'; ui.applyFilters(); },
    slideContainer: (btn, dir) => {
        const wrapper = btn.closest('.slider-wrapper');
        const scroller = wrapper.querySelector('.scroller');
        if (!scroller) return;
        scroller.scrollBy({ left: scroller.clientWidth * dir, behavior: 'smooth' });
    },
    updateIndicator: (scroller) => {
        const wrapper = scroller.closest('.slider-wrapper');
        const indicator = wrapper.querySelector('.image-count-text');
        if (indicator) {
            const idx = Math.round(scroller.scrollLeft / scroller.clientWidth) + 1;
            const total = scroller.querySelectorAll('img').length;
            indicator.innerText = `${idx} / ${total}`;
        }
    },

    populateFilterOptions: () => {
        if (!window.all || !Array.isArray(window.all)) return;
        const makes = [...new Set(window.all.map(v => (v.Make || '').toString().trim().toUpperCase()))].filter(x => x).sort();
        const models = [...new Set(window.all.map(v => (v.Model || '').toString().trim().toUpperCase()))].filter(x => x).sort();
        const makeList = document.getElementById('list-make');
        const modelList = document.getElementById('list-model');
        const advMakeList = document.getElementById('adv-list-make');
        const advModelList = document.getElementById('adv-list-model');
        if (makeList) {
            makeList.innerHTML = `<button onclick="ui.selectOption('make', 'ALL', 'MARCA')" class="w-full text-left px-5 py-3 text-[10px] font-bold text-white/60 hover:text-primary hover:bg-white/5 transition-colors uppercase tracking-widest">TODAS</button>` +
                makes.map(m => `<button onclick="ui.selectOption('make', '${m}', '${m}')" class="w-full text-left px-5 py-3 text-[10px] font-bold text-white hover:text-primary hover:bg-white/5 transition-colors uppercase tracking-widest">${m}</button>`).join('');
        }
        if (modelList) {
            modelList.innerHTML = `<button onclick="ui.selectOption('model', 'ALL', 'MODELO')" class="w-full text-left px-5 py-3 text-[10px] font-bold text-white/60 hover:text-primary hover:bg-white/5 transition-colors uppercase tracking-widest">TODOS</button>` +
                models.map(m => `<button onclick="ui.selectOption('model', '${m}', '${m}')" class="w-full text-left px-5 py-3 text-[10px] font-bold text-white hover:text-primary hover:bg-white/5 transition-colors uppercase tracking-widest">${m}</button>`).join('');
        }
        if (advMakeList) {
            advMakeList.innerHTML = `<button id="adv-make-ALL" onclick="ui.selectOption('make', 'ALL', 'MARCA')" class="adv-filter-chip shrink-0 px-6 py-3 rounded-xl bg-white/5 border border-white/5 text-[10px] font-bold text-white uppercase tracking-widest active">TODAS</button>` +
                makes.map(m => `<button id="adv-make-${m}" onclick="ui.selectOption('make', '${m}', '${m}')" class="adv-filter-chip shrink-0 px-6 py-3 rounded-xl bg-white/5 border border-white/5 text-[10px] font-bold text-white uppercase tracking-widest">${m}</button>`).join('');
        }
        if (advModelList) {
            advModelList.innerHTML = `<button id="adv-model-ALL" onclick="ui.selectOption('model', 'ALL', 'MODELO')" class="adv-filter-chip shrink-0 px-6 py-3 rounded-xl bg-white/5 border border-white/5 text-[10px] font-bold text-white uppercase tracking-widest active">TODOS</button>` +
                models.map(m => `<button id="adv-model-${m}" onclick="ui.selectOption('model', '${m}', '${m}')" class="adv-filter-chip shrink-0 px-6 py-3 rounded-xl bg-white/5 border border-white/5 text-[10px] font-bold text-white uppercase tracking-widest">${m}</button>`).join('');
        }
    },

    openAdvancedFilters: () => {
        const modal = document.getElementById('advanced-filter-modal');
        const content = document.getElementById('advanced-filter-content');
        if (!modal || !content) return;
        modal.classList.remove('hidden');
        setTimeout(() => { content.classList.remove('translate-y-full'); }, 10);
        document.body.style.overflow = 'hidden';
    },

    closeAdvancedFilters: () => {
        const modal = document.getElementById('advanced-filter-modal');
        const content = document.getElementById('advanced-filter-content');
        if (!modal || !content) return;
        content.classList.add('translate-y-full');
        setTimeout(() => { modal.classList.add('hidden'); document.body.style.overflow = ''; }, 300);
    },

    shareInventory: async () => {
        const shareData = { title: 'Zárate Autos - Inventario', text: 'Mira los vehículos disponibles en Zárate Autos', url: window.location.href };
        ui.trackInteraction(null, 'SHARE_INVENTORY');
        try { if (navigator.share) await navigator.share(shareData); else { await navigator.clipboard.writeText(window.location.href); alert('Enlace copiado al portapapeles'); } } catch (err) { console.error(err); }
    },

    toggleDropdown: (type, e) => {
        if (e) e.stopPropagation();
        const menu = document.getElementById(`menu-${type}`);
        if (!menu) return;
        const isActive = menu.classList.contains('active');
        ui.closeAllDropdowns();
        if (!isActive) { menu.classList.add('active'); menu.parentElement.querySelector('.dropdown-arrow')?.classList.add('rotate-180'); }
    },

    closeAllDropdowns: () => {
        document.querySelectorAll('.dropdown-menu').forEach(m => m.classList.remove('active'));
        document.querySelectorAll('.dropdown-arrow').forEach(a => a.classList.remove('rotate-180'));
    },

    selectOption: (type, value, label) => {
        ui.filters[type] = value;
        const labelEl = document.getElementById(`label-${type}`);
        if (labelEl) labelEl.innerText = label;
        const pill = labelEl?.closest('.filter-pill');
        if (pill) {
            const isDefault = value === 'ALL' || value === 999999999 || value === '999999999';
            if (!isDefault) pill.classList.add('active'); else pill.classList.remove('active');
        }
        document.querySelectorAll(`[id^="pill-${type}-"]`).forEach(btn => btn.classList.remove('btn-pill-active'));
        const selectedBtn = document.getElementById(`pill-${type}-${value}`);
        if (selectedBtn) selectedBtn.classList.add('btn-pill-active');
        document.querySelectorAll(`[id^="pill-${type}-"][id$="-mob"]`).forEach(btn => btn.classList.remove('active'));
        const selectedMobBtn = document.getElementById(`pill-${type}-${value}-mob`);
        if (selectedMobBtn) selectedMobBtn.classList.add('active');
        if (type === 'make' || type === 'model') {
            document.querySelectorAll(`[id^="adv-${type}-"]`).forEach(c => c.classList.remove('active'));
            const selectedChip = document.getElementById(`adv-${type}-${value}`);
            if (selectedChip) selectedChip.classList.add('active');
        }
        ui.closeAllDropdowns();
        ui.applyFilters();
    },

    resetFilters: () => {
        ui.filters = { make: 'ALL', model: 'ALL', price: 999999999, condition: 'ALL', trans: 'ALL', type: 'ALL', fuel: 'ALL', year: 'ALL' };
        const labels = { make: 'MARCA', model: 'MODELO', price: 'PRECIO', type: 'TIPO' };
        Object.keys(labels).forEach(id => {
            const el = document.getElementById(`label-${id}`);
            if (el) { el.innerText = labels[id]; el.closest('.filter-pill')?.classList.remove('active'); }
        });
        document.querySelectorAll('[id^="pill-"]').forEach(btn => btn.classList.remove('btn-pill-active', 'active'));
        document.querySelectorAll('.adv-filter-chip').forEach(chip => chip.classList.remove('active'));
        document.querySelectorAll('[id$="-ALL"]').forEach(chip => chip.classList.add('active'));
        if (document.getElementById('input-year')) document.getElementById('input-year').value = '';
        if (document.getElementById('input-year-mob')) document.getElementById('input-year-mob').value = '';
        document.querySelectorAll('#advanced-filter-modal select').forEach(sel => sel.value = sel.options[0].value);
        ui.closeAllDropdowns();
        ui.applyFilters();
    },

    applyFilters: () => {
        if (!window.all) return;
        const { make, model, price, condition, trans, type, fuel, year } = ui.filters;
        const selPrice = parseFloat(price) || 999999999;
        const filtered = window.all.filter(v => {
            const vMake = (v.Make || '').toString().trim().toUpperCase();
            const vModel = (v.Model || '').toString().trim().toUpperCase();
            const vTrans = (v.Transmission || 'MANUAL').toString().toUpperCase();
            const vKM = parseInt(v.Mileage) || 0;
            const vType = (v.VehicleType || '').toString().toUpperCase();
            const vFuel = (v.FuelType || '').toString().toUpperCase();
            const vYear = (v.Year || '').toString();
            const vCondition = (v.Condition || '').toString().toUpperCase();

            const mMake = make === 'ALL' || vMake === (make || '').toString().toUpperCase();

            // Mejora en Model: Búsqueda exacta si viene de selección, o inclusiva si es búsqueda libre
            const mModel = model === 'ALL' || vModel === (model || '').toString().toUpperCase() || vModel.includes((model || '').toString().toUpperCase());

            let nPrice = parseFloat(v.Price) || 0;
            if (v.Currency === 'USD') nPrice *= ui.usdToArs;
            const mPrice = nPrice <= selPrice;

            // Lógica de Condición
            let mCond = true;
            if (condition !== 'ALL') {
                if (vCondition) {
                    mCond = vCondition === condition || vCondition.includes(condition);
                } else {
                    mCond = (condition === 'NUEVO' ? vKM < 100 : vKM >= 100);
                }
            }

            const mTrans = trans === 'ALL' || vTrans.includes((trans || '').toString().toUpperCase());

            // Mapeo Inteligente de Tipos: AUTO engloba SEDAN, HATCHBACK, COUPE
            let mType = type === 'ALL';
            if (!mType) {
                if (type === 'AUTO') {
                    mType = ['SEDAN', 'HATCHBACK', 'COUPE', 'AUTO'].includes(vType);
                } else if (type === 'CAMIONETA') {
                    mType = ['PICKUP', 'CAMIONETA', '4X4'].includes(vType);
                } else {
                    mType = vType.includes(type);
                }
            }

            const mFuel = fuel === 'ALL' || vFuel.includes((fuel || '').toString().toUpperCase());
            const mYear = year === 'ALL' || vYear.includes(year);

            return mMake && mModel && mPrice && mCond && mTrans && mType && mFuel && mYear;
        });
        window.renderGrid(filtered);

        // Tracking de Búsqueda con Debouncing
        if (window.searchTimer) clearTimeout(window.searchTimer);
        window.searchTimer = setTimeout(() => {
            fetch('/api/public/track-search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...ui.filters,
                    agencyId: ui.agencyId,
                    resultCount: filtered.length
                })
            }).catch(err => console.error("Search Tracking Error:", err));
        }, 500);
    },

    trackInteraction: async (vehicleId, actionType, agencyId = null) => {
        try {
            let url = vehicleId ? `/api/public/vehicle/${vehicleId}/track/${actionType}` : `/api/public/track/${actionType}`;
            const aid = agencyId || ui.agencyId;
            if (aid) url += `?agencyId=${aid}`;
            await fetch(url, { method: 'POST' });
        } catch (e) { console.warn(`Tracking failed for ${actionType}:`, e); }
    },

    trackMicrosite: async (id, e) => {
        if (e) e.preventDefault();
        const url = e?.currentTarget?.href;
        await ui.trackInteraction(id, 'MICROSITE_LINK');
        if (url) window.location.href = url;
    },

    trackWhatsApp: async (id, title) => {
        await ui.trackInteraction(id, 'WHATSAPP');
        const phone = ui.agencyData?.ContactPhone?.replace(/\D/g, '') || '5493487222333';
        window.open(`https://wa.me/${phone}?text=Hola, estoy interesado en el vehículo ${title} que vi en Zárate Autos.`, '_blank');
    },

    openModal: async (id) => {
        const modal = document.getElementById('vehicle-modal');
        const content = document.getElementById('modal-content');
        if (!modal || !content) return;
        try {
            const res = await fetch(`/api/public/vehicle/${id}?t=${Date.now()}`);
            const v = await res.json();
            modal.classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            let images = v.Images || [];
            if (images.length === 0) images = [{ ImageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800' }];
            const descriptionHtml = (v.Description || 'Unidad seleccionada bajo estándares de calidad ZarateAutos.').replace(/\n/g, '<br>');
            const headerTitle = ui.agencyData ? ui.agencyData.Name.toUpperCase() : 'ZÁRATE AUTOS';
            content.innerHTML = `
                <div class="bg-surface text-on-surface font-body antialiased md:rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in duration-300 mx-auto max-w-3xl border border-white/5 mt-10">
                    <header class="sticky top-0 w-full z-50 bg-surface/80 backdrop-blur-md border-b border-white/5">
                        <div class="flex justify-between items-center px-5 py-4">
                            <div class="flex items-center gap-4">
                                <button onclick="ui.closeModal()" class="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 active:scale-90 transition-transform"><span class="material-symbols-outlined text-xl">close</span></button>
                                <span class="text-sm font-headline font-bold tracking-widest text-white uppercase leading-none">${headerTitle}</span>
                            </div>
                        </div>
                    </header>
                    <main class="overflow-y-auto no-scrollbar pb-20">
                        <section class="relative h-[65vh] min-h-[350px] w-full overflow-hidden slider-wrapper group">
                            <div class="scroller flex snap-x snap-mandatory overflow-x-auto no-scrollbar scroll-smooth h-full">
                                ${images.map(img => `<img class="w-full h-full object-contain shrink-0 snap-center" src="${img.ImageUrl}" onload="this.classList.add(this.naturalWidth > this.naturalHeight ? 'landscape' : 'portrait')"/>`).join('')}
                            </div>
                            ${images.length > 1 ? `
                                <button onclick="ui.slideContainer(this, -1)" class="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"><span class="material-symbols-outlined">arrow_back_ios</span></button>
                                <button onclick="ui.slideContainer(this, 1)" class="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"><span class="material-symbols-outlined">arrow_forward_ios</span></button>
                            ` : ''}
                        </section>
                        <div class="max-w-3xl mx-auto px-6 py-8 space-y-10">
                            <div class="border-b border-white/5 pb-6">
                                <div class="flex flex-col md:flex-row md:justify-between md:items-baseline gap-4">
                                    <h1 class="text-3xl font-headline font-bold tracking-tighter text-white uppercase">${v.Make || ''} ${v.Model || ''} <span class="text-primary/50">${v.Year || ''}</span></h1>
                                    <div class="flex items-center gap-2">
                                        <span class="text-3xl font-headline font-bold text-primary">${ui.formatCurrency(v.Price, v.Currency)}</span>
                                        <span class="text-[10px] font-bold text-on-surface-variant/40 uppercase tracking-widest">${v.Currency || 'ARS'}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div class="glass-panel p-4 rounded-xl border border-white/5 text-center"><span class="material-symbols-outlined text-primary mb-2">speed</span><p class="text-[9px] uppercase tracking-widest text-on-surface-variant/60">KM</p><p class="text-sm font-bold uppercase">${new Intl.NumberFormat('de-DE').format(v.Mileage || 0)}</p></div>
                                <div class="glass-panel p-4 rounded-xl border border-white/5 text-center"><span class="material-symbols-outlined text-primary mb-2">local_gas_station</span><p class="text-[9px] uppercase tracking-widest text-on-surface-variant/60">Motor</p><p class="text-sm font-bold uppercase">${v.FuelType || 'Nafta'}</p></div>
                                <div class="glass-panel p-4 rounded-xl border border-white/5 text-center"><span class="material-symbols-outlined text-primary mb-2">settings_input_component</span><p class="text-[9px] uppercase tracking-widest text-on-surface-variant/60">Trans</p><p class="text-sm font-bold uppercase">${v.Transmission || 'Manual'}</p></div>
                                <div class="glass-panel p-4 rounded-xl border border-white/5 text-center"><span class="material-symbols-outlined text-primary mb-2">category</span><p class="text-[9px] uppercase tracking-widest text-on-surface-variant/60">Tipo</p><p class="text-sm font-bold uppercase">${v.VehicleType || 'Auto'}</p></div>
                            </div>
                            <section class="space-y-4">
                                <h2 class="text-[10px] font-bold uppercase tracking-[0.3em] text-primary flex items-center gap-2">Descripción</h2>
                                <div class="text-on-surface-variant leading-relaxed text-sm font-light text-balance"><p>${descriptionHtml}</p></div>
                            </section>
                            <section class="space-y-4 pt-6">
                                <button onclick="ui.trackWhatsApp('${v.Id}', '${v.Make} ${v.Model}')" class="w-full py-4 bg-primary text-on-primary font-bold rounded-xl flex items-center justify-center gap-3 hover:opacity-90 active:scale-[0.98] transition-all uppercase text-xs tracking-widest shadow-xl shadow-primary/20">
                                    <span class="material-symbols-outlined text-xl">chat</span> Consultar por WhatsApp
                                </button>
                                <div class="grid grid-cols-3 gap-3">
                                    <button onclick="ui.shareVehicle('${v.Id}', '${v.Make}', '${v.Model}')" class="flex flex-col items-center justify-center py-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all gap-2"><span class="material-symbols-outlined text-xl">share</span><span class="text-[8px] font-bold uppercase tracking-widest">Compartir</span></button>
                                    <button onclick="ui.downloadPDF('${v.Id}')" class="flex flex-col items-center justify-center py-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all gap-2"><span class="material-symbols-outlined text-xl">picture_as_pdf</span><span class="text-[8px] font-bold uppercase tracking-widest">Ficha PDF</span></button>
                                    <button onclick="ui.closeModal()" class="flex flex-col items-center justify-center py-4 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-all gap-2"><span class="material-symbols-outlined text-xl">list</span><span class="text-[8px] font-bold uppercase tracking-widest">Volver</span></button>
                                </div>
                                ${v.AgencyId ? `<div class="pt-6 mt-6 border-t border-white/5 text-center"><p class="text-[9px] uppercase tracking-[0.2em] text-on-surface-variant/40 mb-3">Publicado por</p><a href="/?agency=${v.AgencyId}" onclick="ui.trackMicrosite('${v.Id}', event)" class="inline-flex items-center gap-2 text-xs font-bold text-white hover:underline uppercase tracking-widest">${v.AgencyName || 'Zárate Autos'}</a></div>` : ''}
                            </section>
                        </div>
                    </main>
                </div>
            `;
        } catch (e) { console.error(e); }
    },

    shareVehicle: async (id, make, model) => {
        const url = `${window.location.origin}/?v=${id}`;
        const title = `${make} ${model} | Zárate Autos`;
        const text = `Mira este ${make} ${model} que encontré en Zárate Autos:`;
        await ui.trackInteraction(id, 'SHARE');
        try {
            if (navigator.share) await navigator.share({ title, text, url });
            else { await navigator.clipboard.writeText(`${text} ${url}`); alert('Enlace copiado al portapapeles'); }
        } catch (e) { console.error("Error sharing:", e); }
    },

    downloadPDF: (id) => { window.open(`/api/public/vehicle/${id}/pdf`, '_blank'); },
    closeModal: () => { document.getElementById('vehicle-modal').classList.add('hidden'); document.body.style.overflow = 'auto'; },

    trackAdClick: async (id, url) => {
        try { await fetch(`/api/public/generic-track/AD_CLICK/${id}`, { method: 'POST' }); } catch (e) { }
        if (url) window.open(url, '_blank');
    },
    trackAdView: async (id) => {
        try { await fetch(`/api/public/generic-track/AD_VIEW/${id}`, { method: 'POST' }); } catch (e) { }
    }
};

document.addEventListener('DOMContentLoaded', async () => {
    const grid = document.getElementById('vehicle-grid');
    await ui.initMicrosite();

    window.renderGrid = (data) => {
        if (!grid) return;
        grid.innerHTML = '';

        // Actualizar contador de resultados (Desktop y Mobile)
        const countLabels = document.querySelectorAll('#results-count');
        const countText = data.length === 1 ? '1 UNIDAD DISPONIBLE' : `${data.length} UNIDADES DISPONIBLES`;

        countLabels.forEach(el => {
            el.innerText = countText;
            el.classList.remove('hidden');
        });

        const countLabelMob = document.getElementById('results-count-mob');
        if (countLabelMob) countLabelMob.innerText = data.length;

        const isMicrosite = ui.agencyId !== null;

        // FUERZA BRUTA: Si es micrositio, el grid es de UNA SOLA COLUMNA para que entren las horizontales
        if (isMicrosite) {
            grid.classList.remove('md:grid-cols-2', 'lg:grid-cols-3', 'xl:grid-cols-4');
            grid.classList.add('grid-cols-1', 'gap-y-12');
        } else {
            grid.classList.remove('grid-cols-1');
            grid.classList.add('md:grid-cols-2', 'lg:grid-cols-3', 'xl:grid-cols-4', 'gap-x-8', 'gap-y-16');
        }

        let adCounter = 0;
        data.forEach((v, index) => {
            // INTERCALADO DE PUBLICIDAD
            const adFrequency = ui.adsConfig.frecuencia;

            if (!isMicrosite && index > 0 && index % adFrequency === 0 && window.ads && window.ads.length > 0) {
                const ad = window.ads[adCounter % window.ads.length];
                const adCard = document.createElement('div');
                adCard.className = "group relative overflow-hidden rounded-xl bg-surface-container-high h-full min-h-[300px] border border-white/10 md:col-span-1 lg:col-span-1";
                const imgStr = `<img class="w-full h-full object-cover transition-transform duration-700 hover:scale-105" src="${ad.ImageUrl.startsWith('http') ? ad.ImageUrl : ad.ImageUrl}" />`;
                const contentStr = ad.LinkUrl ? `<div onclick="ui.trackAdClick(${ad.Id}, '${ad.LinkUrl}')" class="block w-full h-full cursor-pointer">${imgStr}</div>` : `<div class="w-full h-full">${imgStr}</div>`;
                adCard.innerHTML = `
                    ${contentStr}
                    <div class="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white/50 text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-white/5 pointer-events-none">Publicidad</div>
                `;
                grid.appendChild(adCard);
                ui.trackAdView(ad.Id);
                adCounter++;
            }

            let images = [];
            try {
                images = (typeof v.ImagesJson === 'string') ? JSON.parse(v.ImagesJson || '[]') : (v.ImagesJson || []);
            } catch (e) {
                console.error("Error al procesar imágenes:", e);
                images = [];
            }
            const mainImages = images.length ? images : [{ ImageUrl: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800' }];
            const card = document.createElement('div');

            if (isMicrosite) {
                // TARJETA HORIZONTAL OBLIGATORIA
                card.className = "group bg-surface-container-low/40 rounded-[2.5rem] border border-white/5 overflow-hidden hover:bg-surface-container-high transition-all duration-500 w-full";
                card.innerHTML = `
                    <div class="flex flex-col md:flex-row w-full">
                        <div class="relative w-full md:w-[45%] aspect-[16/9] md:aspect-auto overflow-hidden slider-wrapper shrink-0">
                            <div class="scroller flex h-full snap-x snap-mandatory overflow-x-auto no-scrollbar scroll-smooth" onscroll="ui.updateIndicator(this)">
                                ${mainImages.map((img) => `<div class="w-full h-full shrink-0 snap-center"><img class="w-full h-full object-cover" src="${img.ImageUrl}" /></div>`).join('')}
                            </div>
                            <div class="absolute top-6 left-6 flex flex-col gap-2">
                                <span class="bg-black/40 backdrop-blur-xl text-white text-[10px] font-bold px-4 py-1.5 rounded-full border border-white/10 w-fit">${v.Year}</span>
                                <span class="bg-primary/20 backdrop-blur-xl text-primary text-[10px] font-bold px-4 py-1.5 rounded-full border border-primary/20 w-fit">${v.Mileage < 100 ? 'NUEVO' : 'USADO'}</span>
                            </div>
                            ${mainImages.length > 1 ? `
                                <div class="absolute inset-y-0 right-4 flex flex-col justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onclick="ui.slideContainer(this, -1)" class="w-8 h-8 rounded-full bg-black/40 backdrop-blur-xl flex items-center justify-center text-white"><span class="material-symbols-outlined text-sm">arrow_back_ios</span></button>
                                    <button onclick="ui.slideContainer(this, 1)" class="w-8 h-8 rounded-full bg-black/40 backdrop-blur-xl flex items-center justify-center text-white"><span class="material-symbols-outlined text-sm">arrow_forward_ios</span></button>
                                </div>
                            ` : ''}
                        </div>
                        <div class="flex-1 p-8 lg:p-12 flex flex-col justify-between">
                            <div class="space-y-6">
                                <div class="flex flex-col lg:flex-row lg:justify-between gap-4">
                                    <div>
                                        <h3 class="text-3xl lg:text-4xl font-headline font-bold text-white uppercase leading-none">${v.Make} <span class="text-white/40">${v.Model}</span></h3>
                                        <div class="text-primary font-bold text-xs uppercase mt-2">Zárate Autos Premium</div>
                                    </div>
                                    <div class="text-3xl lg:text-4xl font-headline font-bold text-primary">${ui.formatCurrency(v.Price, v.Currency)}</div>
                                </div>
                                <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 py-6 border-y border-white/5">
                                    <div class="flex items-center gap-3"><span class="material-symbols-outlined text-primary">speed</span><div><p class="text-[9px] text-white/20 uppercase">KM</p><p class="text-sm font-bold text-white">${new Intl.NumberFormat('de-DE').format(v.Mileage || 0)}</p></div></div>
                                    <div class="flex items-center gap-3"><span class="material-symbols-outlined text-primary">settings_input_component</span><div><p class="text-[9px] text-white/20 uppercase">CAJA</p><p class="text-sm font-bold text-white uppercase">${v.Transmission}</p></div></div>
                                    <div class="flex items-center gap-3"><span class="material-symbols-outlined text-primary">local_gas_station</span><div><p class="text-[9px] text-white/20 uppercase">MOTOR</p><p class="text-sm font-bold text-white uppercase">${v.FuelType}</p></div></div>
                                    <div class="flex items-center gap-3"><span class="material-symbols-outlined text-primary">calendar_today</span><div><p class="text-[9px] text-white/20 uppercase">AÑO</p><p class="text-sm font-bold text-white">${v.Year}</p></div></div>
                                </div>
                            </div>
                            <button onclick="ui.openModal(${v.Id})" class="mt-8 w-fit px-10 py-4 bg-primary text-on-primary font-bold rounded-2xl uppercase text-[11px] tracking-widest shadow-xl shadow-primary/20 hover:scale-105 transition-transform">Ver Detalles</button>
                        </div>
                    </div>
                `;
            } else {
                card.className = "group";
                card.innerHTML = `
                    <div class="relative overflow-hidden rounded-xl bg-surface-container-high slider-wrapper">
                        <div class="scroller flex snap-x snap-mandatory overflow-x-auto no-scrollbar scroll-smooth" onscroll="ui.updateIndicator(this)">
                            ${mainImages.map((img, i) => `<img class="w-full h-full object-contain shrink-0 snap-center transition-transform duration-500 group-hover:scale-105" src="${img.ImageUrl}" onload="const isP = this.naturalHeight > this.naturalWidth; const c = isP ? 'portrait' : 'landscape'; this.classList.add(c); if(${i}===0) this.closest('.scroller').classList.add(c);"/>`).join('')}
                        </div>
                        <div class="absolute top-4 left-4 flex gap-2">
                            <span class="bg-surface-container-lowest/80 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border border-white/5">${v.Mileage < 100 ? 'NUEVO' : 'USADO'}</span>
                        </div>
                        ${mainImages.length > 1 ? `<button onclick="ui.slideContainer(this, -1)" class="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-white"><span class="material-symbols-outlined text-sm">arrow_back_ios</span></button><button onclick="ui.slideContainer(this, 1)" class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/20 flex items-center justify-center text-white"><span class="material-symbols-outlined text-sm">arrow_forward_ios</span></button>` : ''}
                    </div>
                    <div class="mt-5 px-1">
                        <div class="flex justify-between items-baseline gap-2">
                            <h3 class="text-[15px] font-headline font-bold text-white uppercase truncate">${v.Make} ${v.Model}</h3>
                            <div class="text-[15px] font-headline font-bold text-primary shrink-0">${ui.formatCurrency(v.Price, v.Currency)}</div>
                        </div>
                        <button onclick="ui.openModal(${v.Id})" class="mt-6 w-full border border-white/10 px-6 py-3 rounded-xl text-[10px] font-bold text-white hover:bg-white/5 hover:border-primary/30 transition-all uppercase tracking-[0.2em]">Ver Detalles</button>
                    </div>
                `;
            }
            grid.appendChild(card);
        });
    };

    try {
        const inventoryUrl = ui.agencyId ? `/api/public/inventory?agencyId=${ui.agencyId}` : '/api/public/inventory';
        const res = await fetch(inventoryUrl);
        window.all = await res.json();

        try {
            const adsRes = await fetch('/api/public/advertisements');
            const adsData = await adsRes.json();
            if (Array.isArray(adsData)) {
                window.ads = adsData;
            } else {
                window.ads = adsData.ads || [];
                ui.adsConfig.frecuencia = adsData.frequency || 6;
            }
        } catch (e) { window.ads = []; console.error("Ads error:", e); }

        ui.populateFilterOptions();
        window.renderGrid(window.all);
        const vehicleId = new URLSearchParams(window.location.search).get('v');
        if (vehicleId) ui.openModal(vehicleId);
    } catch (e) { console.error("Error inicializando app:", e); }

    document.addEventListener('click', (e) => { if (!e.target.closest('.custom-dropdown')) ui.closeAllDropdowns(); });
});
