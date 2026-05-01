/**
 * ZarateAutos - Showroom Logic
 * VERSION: 1.0.5 - FORCED REFRESH
 */

console.log("--- SCRIPT SHOWROOM CARGADO (V 1.0.5) ---");

window.ui = {
    filters: { make: 'TODOS', model: '', maxPrice: 250000000, condition: 'TODOS' },

    toggleFilters: () => {
        const sheet = document.getElementById('filter-sheet');
        const container = document.getElementById('filter-container');
        if (sheet.classList.contains('hidden')) {
            sheet.classList.remove('hidden');
            setTimeout(() => container.classList.remove('translate-y-full'), 10);
        } else {
            container.classList.add('translate-y-full');
            setTimeout(() => sheet.classList.add('hidden'), 500);
        }
    },

    updatePriceDisplay: (val) => {
        ui.filters.maxPrice = val;
        document.getElementById('price-display').innerText = `$ ${new Intl.NumberFormat('de-DE').format(val)}`;
    },

    setFilter: (type, val) => {
        ui.filters[type] = val;
        if (type === 'make') {
            document.querySelectorAll('.filter-make-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.make === val));
        }
        if (type === 'condition') {
            document.querySelectorAll('.filter-cond-btn').forEach(btn => btn.classList.toggle('active', btn.dataset.cond === val));
        }
    },

    applyFilters: async () => {
        const modelVal = document.getElementById('filter-model').value;
        ui.filters.model = modelVal ? modelVal.trim() : '';
        console.log("BOTÓN APLICAR PRESIONADO. Filtros:", ui.filters);
        ui.toggleFilters();
        await ui.loadInventory();

        // Tracking de Búsqueda (Showroom)
        if (window.searchTimer) clearTimeout(window.searchTimer);
        window.searchTimer = setTimeout(() => {
            fetch('/api/public/track-search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    make: ui.filters.make,
                    model: ui.filters.model,
                    price: ui.filters.maxPrice,
                    condition: ui.filters.condition,
                    agencyId: null, // Showroom general
                    resultCount: window.all ? window.all.length : 0
                })
            }).catch(err => console.error("Showroom Search Tracking Error:", err));
        }, 500);
    },

    resetFilters: async () => {
        console.log("BOTÓN LIMPIAR PRESIONADO.");
        ui.filters = { make: 'TODOS', model: '', maxPrice: 250000000, condition: 'TODOS' };
        document.getElementById('filter-model').value = '';
        document.getElementById('filter-price').value = 250000000;
        ui.updatePriceDisplay(250000000);
        ui.setFilter('make', 'TODOS');
        ui.setFilter('condition', 'TODOS');
        await ui.loadInventory();
    },

    loadInventory: async () => {
        const catalogEl = document.getElementById('showroom-catalog');
        if (!catalogEl) return;
        
        catalogEl.innerHTML = '<div class="col-span-full py-20 text-center opacity-50 uppercase text-[10px] font-black">Actualizando...</div>';

        try {
            const params = new URLSearchParams();
            if (ui.filters.make !== 'TODOS') params.append('make', ui.filters.make);
            if (ui.filters.model !== '') params.append('model', ui.filters.model);
            if (ui.filters.condition !== 'TODOS') params.append('condition', ui.filters.condition);
            params.append('maxPrice', ui.filters.maxPrice);

            const url = `/api/public/inventory?${params.toString()}`;
            console.log("EJECUTANDO FETCH A:", url);

            const res = await fetch(url);
            const data = await res.json();
            window.all = data;
            
            console.log("DATOS RECIBIDOS DEL SERVIDOR:", data);

            // Actualizar Unidades
            const counter = document.getElementById('showroom-total-units');
            if (counter) counter.innerText = `${data.length} Unidades en Stock`;

            // Poblar marcas una sola vez
            if (!ui.makesPopulated && data.length > 0) { ui.populateMakes(data); ui.makesPopulated = true; }

            catalogEl.innerHTML = '';
            if (data.length === 0) {
                catalogEl.innerHTML = '<div class="col-span-full py-32 text-center opacity-30">Sin resultados</div>';
                return;
            }

            data.forEach(v => {
                const card = document.createElement('div');
                card.className = "flex flex-col bg-[#1a1c23]/40 rounded-[40px] p-2 border border-white/5 shadow-2xl transition-all hover:scale-[1.02]";
                let images = [];
                try { images = JSON.parse(v.ImagesJson || '[]'); } catch (e) { }
                const img = images.length > 0 ? images[0].ImageUrl : 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800';

                card.innerHTML = `
                    <div class="aspect-[3/4] rounded-[32px] overflow-hidden mb-6">
                        <img src="${img}" class="w-full h-full object-contain" onload="const isL=this.naturalWidth>this.naturalHeight; this.classList.add(isL?'landscape':'portrait'); if(isL) this.parentElement.classList.replace('aspect-[3/4]','aspect-[4/3]');" />
                    </div>
                    <div class="px-6 pb-6 text-center">
                        <h3 class="text-white text-[20px] font-black uppercase mb-3">${v.Make} ${v.Model}</h3>
                        <div class="text-[25px] font-extrabold text-[#f1cbcb] mb-10">$${new Intl.NumberFormat('de-DE').format(v.Price)}</div>
                        <button onclick="ui.openModal(${v.Id})" class="w-full py-4 rounded-xl border border-[#f1cbcb]/60 text-[13px] font-bold text-[#f1cbcb] hover:bg-[#f1cbcb] hover:text-[#0f1117] transition-all uppercase">VER DETALLES</button>
                    </div>
                `;
                catalogEl.appendChild(card);
            });
        } catch (e) { console.error("Error en LoadInventory:", e); }
    },

    populateMakes: (data) => {
        const container = document.getElementById('filter-makes');
        if (!container) return;
        const makes = [...new Set(data.map(v => v.Make.trim()))].sort();
        container.innerHTML = `<button onclick="ui.setFilter('make', 'TODOS')" class="filter-make-btn active aspect-square flex flex-col items-center justify-center rounded-xl bg-white/5 border border-white/10" data-make="TODOS"><span class="material-symbols-outlined">directions_car</span><span class="text-[10px] font-bold">TODOS</span></button>`;
        makes.forEach(m => {
            const btn = document.createElement('button');
            btn.onclick = () => ui.setFilter('make', m);
            btn.className = "filter-make-btn aspect-square flex flex-col items-center justify-center rounded-xl bg-white/5 border border-white/10";
            btn.dataset.make = m;
            btn.innerHTML = `<span class="text-[10px] font-bold uppercase">${m}</span>`;
            container.appendChild(btn);
        });
    },

    openModal: (id) => { 
        const v = window.all.find(x => x.Id == id);
        alert("Abriendo: " + v.Make + " " + v.Model); 
    },
    closeModal: () => { document.getElementById('vehicle-modal').classList.add('hidden'); document.body.style.overflow = 'auto'; }
};

document.addEventListener('DOMContentLoaded', () => ui.loadInventory());
