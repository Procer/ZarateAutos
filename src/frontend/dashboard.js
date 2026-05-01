/**
 * ZarateAutos Stitch UI Logic
 * VERSION: 2.8.0 - FINAL WIZARD NAVIGATION & UX
 */

window.ui = {
    activeTab: 'ACTIVOS',
    uploadedImages: [],

    setTab: (tab) => {
        ui.activeTab = tab;
        const tabs = document.querySelectorAll('.tab-btn');
        tabs.forEach(t => {
            if (t.id === `tab-${tab}`) {
                t.classList.add('border-brand-red', 'text-white');
                t.classList.remove('border-transparent', 'text-white/40');
            } else {
                t.classList.remove('border-brand-red', 'text-white');
                t.classList.add('border-transparent', 'text-white/40');
            }
        });

        const { role } = ui.getAuth();
        if (role === 'SUPERADMIN') ui.renderSuperAdminDashboard();
        else renderDashboard();
    },

    masterData: {
        'TOYOTA': ['HILUX', 'COROLLA', 'COROLLA CROSS', 'ETIOS', 'YARIS', 'SW4', 'RAV4', 'PRIUS', 'LAND CRUISER', '86', 'HIACE', 'INNOVA', 'CAMRY', 'AVANZA', 'CELICA'],
        'FORD': ['RANGER', 'F-150', 'MAVERICK', 'BRONCO', 'BRONCO SPORT', 'TERRITORY', 'MUSTANG', 'MUSTANG MACH-E', 'FOCUS', 'ECOSPORT', 'KA', 'KUGA', 'FIESTA', 'MONDEO', 'TRANSIT', 'F-100', 'ESCORT', 'EXPLORER', 'SIERRA', 'FALCON'],
        'VOLKSWAGEN': ['AMAROK', 'GOL', 'GOL TREND', 'GOL POWER', 'BORA', 'VENTO', 'T-CROSS', 'NIVUS', 'TAOS', 'POLO', 'VIRTUS', 'TIGUAN', 'UP', 'SAVEIRO', 'GOLF', 'PASSAT', 'SURAN', 'FOX', 'VOYAGE', 'SCIROCCO', 'SANTANA', 'BEETLE', 'NEW BEETLE', 'KOMBI'],
        'FIAT': ['CRONOS', 'PULSE', 'FASTBACK', 'TORO', 'STRADA', 'TITANO', 'MOBI', 'ARGO', 'DUCATO', 'FIORINO', '500', 'SIENA', 'GRAND SIENA', 'PALIO', 'UNO', 'QUBO', 'DOBLO', 'LINEA', 'IDEA', 'PUNTO', 'STILO', 'DUNA', '147', '128', '600'],
        'CHEVROLET': ['S10', 'CRUZE', 'ONIX', 'TRACKER', 'EQUINOX', 'JOY', 'SPIN', 'TRAILBLAZER', 'PRISMA', 'MONTANA', 'SILVERADO', 'CAPTIVA', 'AVEO', 'COBALT', 'SONIC', 'CORSA', 'CLASSIC', 'ASTRA', 'VECTRA', 'MERIVA', 'ZAFIRA', 'AGILE', 'CELTA'],
        'RENAULT': ['ALASKAN', 'KARDIAN', 'KANGOO', 'SANDERO', 'DUSTER', 'KWID', 'STEPWAY', 'LOGAN', 'MASTER', 'OROCH', 'CAPTUR', 'FLUENCE', 'CLIO', 'MEGANE', 'TWINGO', '19', '12', 'FUEGO', 'LAGUNA', 'SYMBOL', 'KOLEOS'],
        'PEUGEOT': ['208', '2008', '3008', '5008', '308', '408', 'PARTNER', '207', '206', '405', '504', 'EXPERT', 'BOXER', 'RCZ', '307', '407', '607'],
        'NISSAN': ['FRONTIER', 'SENTRA', 'KICKS', 'VERSA', 'X-TRAIL', 'LEAF', 'MARCH', 'NOTE', 'MURANO', 'TIIDA', '350Z', '370Z', 'PATHFINDER', 'TERRANO'],
        'JEEP': ['RENEGADE', 'COMPASS', 'COMMANDER', 'WRANGLER', 'GLADIATOR', 'CHEROKEE', 'GRAND CHEROKEE', 'PATRIOT', 'LIBERTY'],
        'HONDA': ['CIVIC', 'ZR-V', 'HR-V', 'CR-V', 'FIT', 'WR-V', 'ACCORD', 'CITY', 'PRELUDE', 'LEGEND', 'PILOT'],
        'CITROEN': ['C3', 'C3 AIRCROSS', 'C4', 'C4 CACTUS', 'BERLINGO', 'C4 LOUNGE', 'C5 AIRCROSS', 'JUMPER', 'JUMPY', 'C3 PICASSO', 'XSARA', 'XANTIA'],
        'RAM': ['1500', '2500', 'RAM 700', 'RAMPAGE'],
        'BMW': ['SERIE 1', 'SERIE 2', 'SERIE 3', 'SERIE 4', 'SERIE 5', 'SERIE 7', 'SERIE 8', 'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'Z4', 'M2', 'M3', 'M4', 'M5', 'M6', 'i3', 'iX'],
        'AUDI': ['A1', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'Q2', 'Q3', 'Q5', 'Q7', 'Q8', 'TT', 'E-TRON', 'R8', 'S3', 'S4', 'RS3', 'RSQ3'],
        'MERCEDES-BENZ': ['CLASE A', 'CLASE B', 'CLASE C', 'CLASE E', 'CLASE S', 'GLA', 'GLB', 'GLC', 'GLE', 'GLS', 'SPRINTER', 'VITO', 'AMG GT', 'G-CLASS', 'ML', 'SLK'],
        'HYUNDAI': ['TUCSON', 'CRETA', 'KONA', 'SANTA FE', 'PALISADE', 'STARIA', 'H1', 'HB20', 'VELOSTER', 'ELANTRA', 'IONIQ', 'i10', 'i30', 'GENESIS'],
        'KIA': ['SPORTAGE', 'SELTOS', 'SORENTO', 'CARNIVAL', 'CERATO', 'RIO', 'PICANTO', 'K2500', 'SOUL', 'MOHAVE'],
        'MITSUBISHI': ['L200', 'OUTLANDER', 'MONTERO', 'ASX', 'ECLIPSE CROSS', 'LANCER'],
        'VOLVO': ['XC40', 'XC60', 'XC90', 'S60', 'S90', 'V40', 'V60'],
        'LAND ROVER': ['DEFENDER', 'RANGE ROVER EVOQUE', 'RANGE ROVER VELAR', 'RANGE ROVER SPORT', 'DISCOVERY', 'DISCOVERY SPORT', 'FREELANDER'],
        'PORSCHE': ['911', 'MACAN', 'CAYENNE', 'TAYCAN', '718 CAYMAN', '718 BOXSTER', 'PANAMERA', 'BOXSTER', 'CAYMAN'],
        'DS': ['DS 3', 'DS 4', 'DS 7 CROSSBACK', 'DS 9'],
        'ALFA ROMEO': ['GIULIA', 'STELVIO', 'GIULIETTA', 'MITO', 'TONALE', '156', '147', '159', 'SPIDER', 'BRERA'],
        'MINI': ['COOPER', 'COUNTRYMAN', 'CLUBMAN', 'PACEMAN'],
        'LEXUS': ['UX', 'NX', 'RX', 'IS', 'ES', 'LS', 'RC'],
        'SUZUKI': ['SWIFT', 'VITARA', 'JIMNY', 'GRAND VITARA', 'BALENO', 'FUN', 'S-CROSS'],
        'SUBARU': ['FORESTER', 'XV', 'OUTBACK', 'IMPREZA', 'WRX', 'LEGACY'],
        'FERRARI': ['458', '488', '812', 'SF90', 'ROMA', 'PORTOFINO', 'F8', 'CALIFORNIA', '430'],
        'MASERATI': ['LEVANTE', 'GHIBLI', 'QUATTROPORTE', 'MC20', 'GRANTURISMO'],
        'JAGUAR': ['XE', 'XF', 'F-PACE', 'E-PACE', 'F-TYPE', 'XJ'],
        'CHERY': ['TIGGO 2', 'TIGGO 4', 'TIGGO 7', 'TIGGO 8', 'QQ', 'ARRIZO 5', 'FACE', 'SKIN'],
        'HAVAL': ['H2', 'H6', 'JOLION'],
        'GREAT WALL': ['WINGLE 7', 'POER', 'WINGLE 5'],
        'JAC': ['S2', 'S3', 'S5', 'T6', 'T8'],
        'BAIC': ['X35', 'X55', 'BJ40', 'SENOVA'],
        'DFSK': ['C31', 'C32', 'C35', 'GLORY 560', 'GLORY 580'],
        'FOTON': ['TUNLAND', 'AUMARK', 'VIEW', 'GRATOUR'],
        'LIFAN': ['X70', 'MYWAY', 'FOISON', 'X60', 'X50'],
        'DODGE': ['JOURNEY', 'RAM', 'CHALLENGER', 'CHARGER'],
        'IVECO': ['DAILY', 'EUROCARGO', 'TECTOR'],
        'SMART': ['FORTWO', 'FORFOUR']
    },

    getAuth: () => {
        const raw = localStorage.getItem('user');
        if (!raw) return { token: null, agencyId: null, role: null };
        const data = JSON.parse(raw);
        const user = data.user || data;
        const role = user.Role || user.role || 'PARTICULAR';
        const agencyId = user.AgencyId || user.agencyId || null; // No forzar 1 si es null
        return {
            token: data.token || user.token,
            agencyId,
            role,
            userId: user.Id || user.id
        };
    },

    logout: () => { localStorage.clear(); window.location.href = './login.html'; },

    showView: (viewId) => {
        const { role } = ui.getAuth();
        const views = ['view-dashboard', 'view-config', 'view-add', 'view-stats', 'view-billing', 'view-onboarding', 'view-ads'];
        views.forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
            // ... resto de lógica de nav ...

            // Update Navigation state
            const navId = id.replace('view-', '');
            const topNav = document.getElementById(`nav-top-view-${navId}`);
            const sideNav = document.getElementById(`nav-side-view-${navId}`);
            const bottomNav = document.getElementById(`nav-bottom-view-${navId}`); // For mobile

            if (topNav) {
                if (id === viewId) {
                    topNav.classList.add('text-brand-red', 'font-bold');
                    topNav.classList.remove('text-slate-400');
                } else {
                    topNav.classList.remove('text-brand-red', 'font-bold');
                    topNav.classList.add('text-slate-400');
                }
            }
            if (sideNav) {
                if (id === viewId) {
                    sideNav.classList.add('text-white', 'bg-[#282933]/40');
                    sideNav.classList.remove('text-slate-500');
                } else {
                    sideNav.classList.remove('text-white', 'bg-[#282933]/40');
                    sideNav.classList.add('text-slate-500');
                }
            }
            if (bottomNav) {
                if (id === viewId) {
                    bottomNav.classList.add('text-brand-red');
                    bottomNav.classList.remove('text-slate-500');
                } else {
                    bottomNav.classList.remove('text-brand-red');
                    bottomNav.classList.add('text-slate-500');
                }
            }
        });

        const target = document.getElementById(viewId);
        if (target) {
            target.classList.remove('hidden');
            const { role } = ui.getAuth();

            if (viewId === 'view-dashboard') {
                if (role === 'SUPERADMIN') ui.renderSuperAdminDashboard();
                else renderDashboard();
            }
            if (viewId === 'view-add') ui.initWizard();
            if (viewId === 'view-stats') ui.renderStats();
            if (viewId === 'view-billing') ui.renderBilling();
            if (viewId === 'view-ads') ui.renderAds();

            // Restricción para Particulares (No mostrar configuración de micro-sitio)
            const msSection = document.getElementById('config-microsite-section');
            if (msSection) {
                if (role === 'PARTICULAR') msSection.classList.add('hidden');
                else msSection.classList.remove('hidden');
            }
        }
    },

    initWizard: () => {
        ui.wizardStep(1);
        ui.uploadedImages = [];
        ui.renderPhotoGrid();
        ui.renderMakes();
        document.getElementById('form-add-vehicle').reset();
        ui.resetMakeSelection();
        ui.setWizardPill('condition', 'USADO');
        ui.setWizardPill('currency', 'USD');
        ui.setWizardPill('fuel', 'NAFTA');
        ui.setWizardPill('trans', 'MANUAL');
        ui.setWizardPill('type', 'SEDAN');
    },

    wizardStep: (step) => {
        ['step-1', 'step-2', 'step-3'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.add('hidden');
        });
        const target = document.getElementById(`step-${step}`);
        if (target) target.classList.remove('hidden');

        for (let i = 1; i <= 3; i++) {
            const dot = document.getElementById(`step-dot-${i}`);
            if (!dot) continue;
            if (i <= step) {
                dot.classList.add('bg-brand-red', 'text-white', 'shadow-brand-red/20');
                dot.classList.remove('bg-surface-container-high', 'text-white/30');
            } else {
                dot.classList.remove('bg-brand-red', 'text-white', 'shadow-brand-red/20');
                dot.classList.add('bg-surface-container-high', 'text-white/30');
            }
        }
    },

    renderMakes: (filter = '') => {
        const grid = document.getElementById('make-grid');
        if (!grid) return;
        const makes = Object.keys(ui.masterData).sort();
        const filtered = makes.filter(m => m.toLowerCase().includes(filter.toLowerCase()));
        grid.innerHTML = filtered.map(m => `
            <button type="button" onclick="ui.selectMake('${m}')" class="brand-model-btn">${m}</button>
        `).join('');
    },

    selectMake: (make) => {
        document.getElementById('add-make').value = make;
        document.getElementById('selected-make-label').innerText = make;
        document.getElementById('make-selection-display').classList.add('hidden');
        document.getElementById('model-selection-display').classList.remove('hidden');
        ui.renderModels(make);
    },

    resetMakeSelection: () => {
        const elMake = document.getElementById('make-selection-display');
        const elModel = document.getElementById('model-selection-display');
        const elIdent = document.getElementById('identity-details');

        if (elMake) elMake.classList.remove('hidden');
        if (elModel) elModel.classList.add('hidden');
        if (document.getElementById('type-selection-display'))
            document.getElementById('type-selection-display').classList.add('hidden');
        if (elIdent) elIdent.classList.add('hidden');

        const addMake = document.getElementById('add-make');
        if (addMake) addMake.value = '';
    },

    backToModels: () => {
        document.getElementById('identity-details').classList.add('hidden');
        document.getElementById('type-selection-display').classList.add('hidden'); // Asegurar
        document.getElementById('model-selection-display').classList.remove('hidden');
    },

    backToTypes: () => {
        document.getElementById('identity-details').classList.add('hidden');
        document.getElementById('type-selection-display').classList.remove('hidden');
    },

    renderModels: (make, filter = '') => {
        const grid = document.getElementById('model-grid');
        if (!grid) return;
        const models = ui.masterData[make] || [];
        const filtered = models.filter(m => m.toLowerCase().includes(filter.toLowerCase()));
        grid.innerHTML = filtered.map(m => `
            <button type="button" onclick="ui.selectModel('${m}')" class="brand-model-btn">${m}</button>
        `).join('');
    },

    selectModel: (model) => {
        document.getElementById('add-model').value = model;
        document.getElementById('model-selection-display').classList.add('hidden');
        document.getElementById('type-selection-display').classList.remove('hidden');
        ui.renderTypes();
    },

    vehicleTypes: ['SEDAN', 'SUV', 'PICKUP', 'HATCHBACK', 'COUPE', 'VAN', 'UTILITARIO', 'CAMION', 'MOTO', 'OTRO'],

    renderTypes: () => {
        const grid = document.getElementById('type-grid');
        if (!grid) return;
        grid.innerHTML = ui.vehicleTypes.map(t => `
            <button type="button" onclick="ui.selectType('${t}')" class="brand-model-btn">${t}</button>
        `).join('');
    },

    selectType: (type) => {
        document.getElementById('add-type').value = type;
        document.getElementById('selected-type-label').innerText = type;
        document.getElementById('type-selection-display').classList.add('hidden');
        document.getElementById('identity-details').classList.remove('hidden');
    },

    setWizardPill: (type, val) => {
        const el = document.getElementById(`add-${type}`);
        if (el) el.value = val;
        document.querySelectorAll(`.pill-${type}`).forEach(p => p.classList.remove('active'));
        const pill = document.getElementById(`pill-${type}-${val}`);
        if (pill) pill.classList.add('active');

        // Lógica especial para algunos campos
        if (type === 'condition') {
            const usedInfo = document.getElementById('used-vehicle-info');
            const elYear = document.getElementById('add-year');
            const elKm = document.getElementById('add-mileage');
            if (val === 'NUEVO') {
                if (usedInfo) usedInfo.classList.add('hidden');
                if (elYear) elYear.value = new Date().getFullYear();
                if (elKm) elKm.value = 0;
            } else if (usedInfo) {
                usedInfo.classList.remove('hidden');
            }
        }

        if (type === 'currency' && ui.formatCurrency) {
            const elP = document.getElementById('add-price');
            const elC = document.getElementById('add-purchase-price');
            const elPDisp = document.getElementById('add-price-display');
            const elCDisp = document.getElementById('add-purchase-price-display');

            const pVal = elP ? (elP.value || 0) : 0;
            const cVal = elC ? (elC.value || 0) : 0;

            if (elPDisp) elPDisp.value = ui.formatCurrency(pVal, val);
            if (elCDisp) elCDisp.value = ui.formatCurrency(cVal, val);
        }
    },

    handleImageUpload: (files) => {
        const fileList = Array.from(files);
        fileList.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => { ui.uploadedImages.push(e.target.result); ui.renderPhotoGrid(); };
            reader.readAsDataURL(file);
        });
    },

    renderPhotoGrid: () => {
        const grid = document.getElementById('photo-previews');
        if (!grid) return;
        const uploadBtn = `
            <label class="border-2 border-dashed border-white/10 rounded-2xl aspect-square flex flex-col items-center justify-center cursor-pointer hover:bg-brand-red/5 transition-all group">
                <span class="material-symbols-outlined text-brand-red text-4xl group-hover:scale-110 transition-all">add_a_photo</span>
                <input type="file" id="input-photos" class="hidden" multiple accept="image/*" onchange="ui.handleImageUpload(this.files)">
            </label>
        `;
        grid.innerHTML = ui.uploadedImages.map((img, index) => `
            <div class="aspect-square rounded-2xl overflow-hidden relative border-2 ${index === 0 ? 'border-brand-red shadow-lg shadow-brand-red/20' : 'border-white/5'} group">
                <img src="${img}" class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3">
                    <div class="flex gap-2">
                        <button type="button" onclick="ui.removePhoto(${index})" class="w-8 h-8 bg-brand-red rounded-full text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform" title="Eliminar">
                            <span class="material-symbols-outlined text-sm">close</span>
                        </button>
                        ${index !== 0 ? `
                        <button type="button" onclick="ui.movePhotoToStart(${index})" class="w-8 h-8 bg-amber-500 rounded-full text-white flex items-center justify-center shadow-lg hover:scale-110 transition-transform" title="Hacer Principal">
                            <span class="material-symbols-outlined text-sm">star</span>
                        </button>` : ''}
                    </div>
                    
                    <div class="flex gap-2">
                        <button type="button" onclick="ui.movePhoto(${index}, -1)" 
                            class="w-10 h-10 bg-white/20 hover:bg-white/40 rounded-xl text-white flex items-center justify-center transition-all ${index === 0 ? 'opacity-30 pointer-events-none' : ''}">
                            <span class="material-symbols-outlined">arrow_back</span>
                        </button>
                        <button type="button" onclick="ui.movePhoto(${index}, 1)" 
                            class="w-10 h-10 bg-white/20 hover:bg-white/40 rounded-xl text-white flex items-center justify-center transition-all ${index === ui.uploadedImages.length - 1 ? 'opacity-30 pointer-events-none' : ''}">
                            <span class="material-symbols-outlined">arrow_forward</span>
                        </button>
                    </div>
                </div>
                ${index === 0 ? '<div class="absolute bottom-2 left-0 w-full text-center"><span class="bg-brand-red text-white text-[7px] font-black uppercase px-2 py-0.5 rounded-full">Principal</span></div>' : ''}
            </div>
        `).join('') + uploadBtn;
    },

    movePhotoToStart: (index) => {
        const img = ui.uploadedImages.splice(index, 1)[0];
        ui.uploadedImages.unshift(img);
        ui.renderPhotoGrid();
    },

    movePhoto: (index, delta) => {
        const newIndex = index + delta;
        if (newIndex < 0 || newIndex >= ui.uploadedImages.length) return;
        const arr = ui.uploadedImages;
        [arr[index], arr[newIndex]] = [arr[newIndex], arr[index]];
        ui.renderPhotoGrid();
    },

    removePhoto: (index) => { ui.uploadedImages.splice(index, 1); ui.renderPhotoGrid(); },

    submitVehicle: async (e) => {
        if (e) e.preventDefault();
        const { token, agencyId } = ui.getAuth();
        const body = {
            agencyId: parseInt(agencyId),
            make: document.getElementById('add-make').value,
            model: document.getElementById('add-model').value,
            version: document.getElementById('add-version').value,
            condition: document.getElementById('add-condition').value,
            year: parseInt(document.getElementById('add-year').value) || new Date().getFullYear(),
            mileage: ui.unformatNumber(document.getElementById('add-mileage').value) || 0,
            price: ui.unformatNumber(document.getElementById('add-price').value) || 0,
            purchasePrice: ui.unformatNumber(document.getElementById('add-purchase-price').value) || 0,
            currency: document.getElementById('add-currency').value,
            fuelType: document.getElementById('add-fuel').value,
            transmission: document.getElementById('add-trans').value,
            type: document.getElementById('add-type').value,
            notes: document.getElementById('add-notes').value,
            images: ui.uploadedImages,
            vin: 'V-' + Math.random().toString(36).substr(2, 7).toUpperCase()
        };
        if (!body.make || !body.model || !body.price || !body.year) return alert('Completa los datos obligatorios (Marca, Modelo, Año y Precio)');
        try {
            const res = await fetch('/api/vehicles', { method: 'POST', headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
            if (res.ok) { alert('✅ ¡Publicado!'); ui.showView('view-dashboard'); }
            else { const err = await res.json(); alert('❌ ' + err.error); }
        } catch (e) { alert('Error de conexión'); }
    },

    formatCurrency: (val, currency = 'ARS') => {
        const formatted = ui.formatNumber(val);
        return currency === 'ARS' ? `$ ${formatted}` : `US$ ${formatted}`;
    },

    // --- NUEVOS HELPERS PARA FORMATEO DE INPUTS ---
    formatNumber: (val) => {
        if (val === null || val === undefined || val === '') return '';
        let [int, dec] = val.toString().split('.');
        int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        return dec !== undefined ? `${int},${dec}` : int;
    },

    unformatNumber: (str) => {
        if (!str) return 0;
        // Eliminar puntos de miles y cambiar coma por punto decimal
        const clean = str.toString().replace(/\./g, '').replace(',', '.');
        return parseFloat(clean) || 0;
    },

    handleNumberInput: (el) => {
        let val = el.value.replace(/[^\d]/g, '');
        if (!val) { el.value = ''; return; }
        el.value = val.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    },

    handlePriceInput: (el) => {
        let cursorPosition = el.selectionStart;
        let oldLength = el.value.length;

        // Limpiar todo excepto números y una sola coma
        let val = el.value.replace(/[^\d,]/g, '');
        const commaCount = (val.match(/,/g) || []).length;
        if (commaCount > 1) {
            val = val.substring(0, val.lastIndexOf(','));
        }

        let [int, dec] = val.split(',');
        if (int !== undefined) {
            int = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        }

        let formatted = int || '';
        if (dec !== undefined) {
            formatted += ',' + dec.substring(0, 2);
        } else if (val.includes(',')) {
            formatted += ',';
        }

        el.value = formatted;

        // Reposicionar cursor para que no salte al final
        let newLength = el.value.length;
        let diff = newLength - oldLength;
        el.setSelectionRange(cursorPosition + diff, cursorPosition + diff);
    },

    changeStatus: async (id, status) => {
        const { token } = ui.getAuth();
        if (!confirm(`¿Confirmar cambio a estado ${status}?`)) return;
        try {
            const res = await fetch(`/api/vehicles/${id}/status`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            if (res.ok) renderDashboard();
            else alert('Error al cambiar estado');
        } catch (e) { alert('Error de conexión'); }
    }
};

async function renderDashboard() {
    const list = document.getElementById('inventory-list');
    if (!list) return;
    const { token, agencyId, role } = ui.getAuth();

    if (role === 'SUPERADMIN') {
        ui.renderSuperAdminDashboard();
        return;
    }

    try {
        const res = await fetch(`/api/admin/inventory?agencyId=${agencyId}`, { headers: { 'Authorization': `Bearer ${token}` } });
        const data = await res.json();

        const filtered = data.filter(v => {
            const status = (v.Status || '').toUpperCase();
            if (ui.activeTab === 'ACTIVOS') return ['PUBLICADO', 'PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE'].includes(status);
            if (ui.activeTab === 'VENDIDOS') return status === 'VENDIDO' || status === 'SOLDOUT';
            if (ui.activeTab === 'NO_ACTIVOS') {
                const isActive = ['PUBLICADO', 'PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE'].includes(status);
                const isSold = status === 'VENDIDO' || status === 'SOLDOUT';
                return !isActive && !isSold;
            }
            return true;
        });

        // Calcular Métricas de la Solapa
        const totalUSD = filtered.reduce((sum, v) => v.Currency === 'USD' ? sum + (v.Price || 0) : sum, 0);
        const totalARS = filtered.reduce((sum, v) => v.Currency === 'ARS' ? sum + (v.Price || 0) : sum, 0);

        // Ganancia (Solo si es Vendidos)
        const profitUSD = ui.activeTab === 'VENDIDOS' ? filtered.reduce((sum, v) => v.Currency === 'USD' ? sum + ((v.Price || 0) - (v.PurchasePrice || 0)) : sum, 0) : 0;
        const profitARS = ui.activeTab === 'VENDIDOS' ? filtered.reduce((sum, v) => v.Currency === 'ARS' ? sum + ((v.Price || 0) - (v.PurchasePrice || 0)) : sum, 0) : 0;

        const totalViews = filtered.reduce((sum, v) => sum + (v.ViewsCount || 0), 0);

        // Actualizar Card 1: Cantidad
        const statTotal = document.getElementById('stat-total');
        if (statTotal) statTotal.innerText = filtered.length;

        // Actualizar Card 2: Valor
        const statValue = document.getElementById('stat-value');
        if (statValue) {
            statValue.innerHTML = `
                <span class="text-[10px] font-black text-blue-400 uppercase tracking-widest">${ui.formatCurrency(totalUSD, 'USD')}</span>
                <span class="text-2xl md:text-3xl font-headline font-black text-white tracking-tighter">${ui.formatCurrency(totalARS, 'ARS')}</span>
            `;
        }

        // Actualizar Card 3: Dinámico (Interacciones o Ganancia)
        const dynamicLabel = document.getElementById('dynamic-label');
        const dynamicContainer = document.getElementById('dynamic-value-container');

        if (dynamicContainer && dynamicLabel) {
            if (ui.activeTab === 'VENDIDOS') {
                dynamicLabel.innerText = 'Ganancia Bruta';
                dynamicContainer.innerHTML = `
                    <div class="flex flex-col">
                        <span class="text-[10px] font-black text-tertiary uppercase tracking-widest">+ ${ui.formatCurrency(profitUSD, 'USD')}</span>
                        <span class="text-2xl md:text-3xl font-headline font-black text-white tracking-tighter">+ ${ui.formatCurrency(profitARS, 'ARS')}</span>
                    </div>
                `;
            } else {
                dynamicLabel.innerText = 'Interacciones Totales';
                dynamicContainer.innerHTML = `
                    <span class="font-headline text-4xl md:text-6xl font-bold text-white tracking-tighter">${totalViews.toLocaleString()}</span>
                    <span class="material-symbols-outlined text-brand-red animate-pulse">monitoring</span>
                `;
            }
        }

        // Conteo de vehículos activos para validación de cupos
        const activeCount = data.filter(v => {
            const s = (v.Status || '').toUpperCase();
            return ['PUBLICADO', 'PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE'].includes(s);
        }).length;

        // Actualizar Card 4: Suscripción
        try {
            const agencyRes = await fetch(`/api/admin/agency/${agencyId}`, { headers: { 'Authorization': `Bearer ${token}` } });
            const agency = await agencyRes.json();
            const planMap = { 'PLAN_1': 'Individual', 'PLAN_5': 'Pack 5', 'PLAN_15': 'Pack 15', 'PLAN_50': 'Pack 50' };

            const dashPlan = document.getElementById('dash-billing-plan');
            const dashDot = document.getElementById('dash-billing-dot');

            const isActive = (agency.SubscriptionStatus === 'ACTIVE');
            const isFull = activeCount >= (agency.MaxSlots || 0);

            if (dashPlan) dashPlan.innerText = planMap[agency.CurrentPlanId] || 'Sin Plan';
            if (dashDot) {
                dashDot.className = `w-2 h-2 rounded-full ${isActive ? 'bg-tertiary animate-pulse' : 'bg-red-500'}`;
            }

            // Deshabilitar botón de publicación si no hay plan activo o está lleno
            const addBtn = document.querySelector('button[onclick="ui.showView(\'view-add\')"]');
            if (addBtn && role !== 'SUPERADMIN') {
                if (!isActive) {
                    addBtn.disabled = true;
                    addBtn.classList.remove('shimmer');
                    addBtn.classList.add('bg-slate-800', 'text-slate-500', 'cursor-not-allowed', 'opacity-50');
                    addBtn.innerHTML = '<span class="material-symbols-outlined">block</span> PLAN REQUERIDO';
                    addBtn.onclick = null;
                } else if (isFull) {
                    addBtn.disabled = true;
                    addBtn.classList.remove('shimmer');
                    addBtn.classList.add('bg-slate-800', 'text-amber-500', 'cursor-not-allowed', 'opacity-50');
                    addBtn.innerHTML = '<span class="material-symbols-outlined">warning</span> LÍMITE ALCANZADO';
                    addBtn.onclick = null;
                } else {
                    addBtn.disabled = false;
                    addBtn.classList.add('shimmer');
                    addBtn.classList.remove('bg-slate-800', 'text-slate-500', 'text-amber-500', 'cursor-not-allowed', 'opacity-50');
                    addBtn.innerHTML = '<span class="material-symbols-outlined">add_circle</span> NUEVA PUBLICACIÓN';
                    addBtn.setAttribute('onclick', "ui.showView('view-add')");
                }
            }
        } catch (e) { console.error("Error updating dash billing card:", e); }

        list.innerHTML = filtered.map(v => {
            const status = (v.Status || '').toUpperCase();
            const isSold = status === 'VENDIDO' || status === 'SOLDOUT';

            // Mapeo de estados a Español
            let statusLabel = status;
            if (['PUBLICADO', 'PUBLISHED', 'ACTIVE', 'PUBLISHED_EDITABLE', 'ACTIVO'].includes(status)) statusLabel = 'PUBLICADO';
            if (isSold) statusLabel = 'VENDIDO';
            if (status === 'REJECTED') statusLabel = 'RECHAZADO';
            if (status === 'PENDING') statusLabel = 'PENDIENTE';

            return `
            <div class="bg-[#1a1c26] border border-white/5 rounded-[2rem] overflow-hidden hover:border-white/10 transition-all group duration-500 shadow-2xl">
                <div class="flex flex-col lg:flex-row p-2">
                    <!-- Media Section -->
                    <div class="relative w-full lg:w-72 h-64 lg:h-auto overflow-hidden rounded-[1.5rem] shrink-0">
                        <img src="${v.MainImage || ''}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" onerror="this.src='https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=400'">
                        <div class="absolute top-4 left-4">
                            <span class="px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full text-[8px] font-black uppercase tracking-widest text-white border border-white/10 flex items-center gap-2">
                                <span class="w-1.5 h-1.5 rounded-full ${isSold ? 'bg-orange-500 shadow-[0_0_10px_#f97316]' : 'bg-green-500 shadow-[0_0_10px_#22c55e]'} animate-pulse"></span>
                                ${statusLabel}
                            </span>
                        </div>
                    </div>

                    <!-- Info & Metrics Section -->
                    <div class="flex-1 p-6 md:p-8 flex flex-col justify-between gap-8">
                        <div>
                            <div class="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                                <div>
                                    <h3 class="text-2xl md:text-3xl font-headline font-bold text-white uppercase tracking-tighter leading-none mb-2">
                                        ${v.Make} <span class="text-white/40">${v.Model}</span>
                                    </h3>
                                    <div class="flex flex-wrap items-center gap-3">
                                        <span class="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">${v.Version || 'STANDARD'}</span>
                                        <span class="w-1 h-1 bg-white/10 rounded-full"></span>
                                        <span class="text-[10px] font-black text-white/60 uppercase tracking-[0.2em]">${v.Year}</span>
                                        <span class="w-1 h-1 bg-white/10 rounded-full"></span>
                                        <span class="text-[10px] font-black text-white/60 uppercase tracking-[0.2em]">${v.Mileage.toLocaleString()} KM</span>
                                    </div>
                                </div>
                                <div class="text-left md:text-right">
                                    <div class="flex flex-col items-start md:items-end gap-1">
                                        <p class="text-[9px] font-black text-blue-400 uppercase tracking-[0.3em] opacity-60">Costo: ${ui.formatCurrency(v.PurchasePrice, v.Currency)}</p>
                                        <p class="text-3xl font-headline font-black text-white tracking-tighter">${ui.formatCurrency(v.Price, v.Currency)}</p>
                                        ${isSold ? `
                                            <div class="mt-1 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full overflow-hidden">
                                                <p class="text-[9px] font-black text-green-500 uppercase tracking-widest">+ Ganancia: ${ui.formatCurrency((v.Price - v.PurchasePrice), v.Currency)}</p>
                                            </div>
                                        ` : `
                                            <p class="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-1">Precio de Venta</p>
                                        `}
                                    </div>
                                </div>
                            </div>

                            <!-- Performance Grid (Glass Style) -->
                            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
                                <div class="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex flex-col items-center group/stat hover:bg-white/[0.06] transition-all">
                                    <span class="material-symbols-outlined text-xl text-blue-400/60 mb-1 group-hover/stat:scale-110 transition-transform">visibility</span>
                                    <span class="text-sm font-black text-white leading-none">${v.ViewsCount || 0}</span>
                                    <p class="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-2">Vistas</p>
                                </div>
                                <div class="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex flex-col items-center group/stat hover:bg-white/[0.06] transition-all">
                                    <span class="material-symbols-outlined text-xl text-green-400/60 mb-1 group-hover/stat:scale-110 transition-transform">chat</span>
                                    <span class="text-sm font-black text-white leading-none">${v.WhatsappClicks || 0}</span>
                                    <p class="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-2">WhatsApp</p>
                                </div>
                                <div class="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex flex-col items-center group/stat hover:bg-white/[0.06] transition-all">
                                    <span class="material-symbols-outlined text-xl text-purple-400/60 mb-1 group-hover/stat:scale-110 transition-transform">share</span>
                                    <span class="text-sm font-black text-white leading-none">${v.ShareCount || 0}</span>
                                    <p class="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-2">Share</p>
                                </div>
                                <div class="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex flex-col items-center group/stat hover:bg-white/[0.06] transition-all">
                                    <span class="material-symbols-outlined text-xl text-brand-red/60 mb-1 group-hover/stat:scale-110 transition-transform">picture_as_pdf</span>
                                    <span class="text-sm font-black text-white leading-none">${v.PdfDownloads || 0}</span>
                                    <p class="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-2">PDF</p>
                                </div>
                                <div class="bg-white/[0.03] border border-white/5 rounded-2xl p-4 flex flex-col items-center group/stat hover:bg-white/[0.06] transition-all">
                                    <span class="material-symbols-outlined text-xl text-orange-400/60 mb-1 group-hover/stat:scale-110 transition-transform">storefront</span>
                                    <span class="text-sm font-black text-white leading-none">${v.MicrositeClicks || 0}</span>
                                    <p class="text-[7px] font-bold text-slate-500 uppercase tracking-widest mt-2">Visitas Agencia</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Actions Panel -->
                    <div class="w-full lg:w-64 bg-black/20 p-6 flex flex-col gap-2 justify-center border-l border-white/5">
                        <button onclick="ui.viewPDF(${v.Id})" class="w-full h-12 bg-white/5 text-white rounded-xl border border-white/10 flex items-center justify-start px-5 gap-4 hover:bg-brand-red hover:text-white transition-all group overflow-hidden relative">
                            <span class="material-symbols-outlined text-lg relative z-10">picture_as_pdf</span>
                            <span class="text-[9px] font-black uppercase tracking-widest relative z-10">Ficha Técnica</span>
                        </button>
                        <button onclick="ui.handleQR(${v.Id}, ${v.QrCodeUrl ? `'${v.QrCodeUrl}'` : 'null'})" class="w-full h-12 bg-white/5 text-white rounded-xl border border-white/10 flex items-center justify-start px-5 gap-4 hover:bg-blue-600 hover:text-white transition-all group">
                            <span class="material-symbols-outlined text-lg">qr_code_2</span>
                            <span class="text-[9px] font-black uppercase tracking-widest">${v.QrCodeUrl ? 'Ver QR' : 'Generar QR'}</span>
                        </button>
                        <div class="h-[1px] bg-white/5 my-2"></div>
                        <button onclick="ui.changeStatus(${v.Id}, 'VENDIDO')" class="w-full h-12 bg-green-500/10 text-green-500 rounded-xl border border-green-500/20 flex items-center justify-start px-5 gap-4 hover:bg-green-500 hover:text-white transition-all">
                            <span class="material-symbols-outlined text-lg">sell</span>
                            <span class="text-[9px] font-black uppercase tracking-widest">Vendido</span>
                        </button>
                        <button onclick="ui.deleteVehicle(${v.Id})" class="w-full h-12 bg-white/2 text-white/30 rounded-xl border border-white/5 flex items-center justify-start px-5 gap-4 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all group">
                            <span class="material-symbols-outlined text-lg">delete</span>
                            <span class="text-[9px] font-black uppercase tracking-widest">Eliminar</span>
                        </button>
                    </div>
                </div>
            </div>
            `;
        }).join('') || '<p class="text-slate-500 text-center py-20 uppercase font-black text-[10px] tracking-[0.5em]">Sin unidades en esta sección</p>';
        document.getElementById('stat-total').innerText = filtered.length;
    } catch (e) { }
}

// Helpers Extra para el Dash
ui.viewPDF = (id) => window.open(`/api/public/vehicle/${id}/pdf`, '_blank');

ui.handleQR = async (id, url) => {
    if (url && url !== 'null' && url !== null) {
        // Si el QR ya existe, abrirlo en un modal o nueva pestaña
        const win = window.open();
        win.document.write(`<body style="margin:0; background:#040506; display:flex; justify-content:center; align-items:center; height:100vh;"><img src="${url}" style="max-width:90%; border-radius:20px; box-shadow: 0 20px 50px rgba(0,0,0,0.5);"></body>`);
    } else {
        // Si no existe, generarlo
        try {
            const btn = event.currentTarget;
            const originalHtml = btn.innerHTML;
            btn.innerHTML = '<span class="animate-spin material-symbols-outlined text-lg">sync</span><span class="text-[9px] font-black uppercase tracking-widest">Generando...</span>';
            btn.disabled = true;

            const res = await fetch(`/api/media/qr/${id}`);
            const data = await res.json();

            if (data.success) {
                renderDashboard(); // Recargar para mostrar "Ver QR"
            } else {
                alert('Error al generar QR: ' + (data.error || 'Unknown error'));
                btn.innerHTML = originalHtml;
                btn.disabled = false;
            }
        } catch (e) {
            alert('Error de conexión al generar QR');
        }
    }
};

ui.renderStats = async () => {
    const { agencyId, role } = ui.getAuth();
    if (!window.charts) window.charts = {};

    try {
        const kpiContainer = document.getElementById('stats-kpis');
        if (kpiContainer) kpiContainer.innerHTML = '<div class="col-span-full py-10 text-center animate-pulse text-[10px] uppercase font-black text-slate-500 tracking-[0.5em]">Iniciando Protocolos de Inteligencia...</div>';

        // Determinar qué endpoints llamar según el rol
        const calls = [fetch('/api/public/search-trends')];
        if (role !== 'SUPERADMIN') {
            calls.push(fetch(`/api/public/search-trends?agencyId=${agencyId}`));
            calls.push(fetch(`/api/public/temporal-stats?agencyId=${agencyId}`));
        } else {
            // Para SuperAdmin, temporal stats globales (llamada sin agencyId)
            calls.push(fetch('/api/public/temporal-stats'));
        }

        const responses = await Promise.all(calls);
        const dataGlobal = await responses[0].json();
        const dataAgency = role !== 'SUPERADMIN' ? await responses[1].json() : null;
        const dataTemporal = role !== 'SUPERADMIN' ? await responses[2].json() : await responses[1].json();

        // Limpiar gráficos previos
        Object.values(window.charts).forEach(c => c.destroy());
        window.charts = {};
        if (typeof ChartDataLabels !== 'undefined') Chart.register(ChartDataLabels);

        const globalContainer = document.getElementById('stats-global-container');
        const agencyContainer = document.getElementById('stats-agency-container');

        // --- RENDER KPIs ---
        if (kpiContainer) {
            const kpis = [
                { label: 'Demanda Nacional', value: dataGlobal.totalSearches || 0, icon: 'public', bg: 'from-blue-500/20' }
            ];
            if (role !== 'SUPERADMIN' && dataAgency) {
                kpis.push({ label: 'Impacto Agencia', value: dataAgency.totalVisits || 0, icon: 'trending_up', bg: 'from-brand-red/20' });
            } else {
                kpis.push({ label: 'Visitas Globales', value: dataGlobal.totalVisits || 0, icon: 'group', bg: 'from-tertiary/20' });
            }

            kpiContainer.className = "grid grid-cols-1 md:grid-cols-2 gap-6 mb-12";
            kpiContainer.innerHTML = kpis.map(kpi => `
                <div class="bg-gradient-to-br ${kpi.bg} to-transparent border border-white/5 p-10 rounded-[2.5rem] relative overflow-hidden group">
                    <span class="material-symbols-outlined absolute -right-4 -bottom-4 text-white/5 text-[120px] transition-transform group-hover:scale-110">${kpi.icon}</span>
                    <p class="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] mb-4">${kpi.label}</p>
                    <h4 class="text-6xl font-headline font-black text-white tracking-tighter">${(kpi.value || 0).toLocaleString()}</h4>
                </div>
            `).join('');
        }

        // --- CHART HELPERS ---
        const renderChartCard = (id, title, subtitle, isDoughnut = true) => `
            <div class="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 hover:bg-white/[0.04] transition-all group">
                <div class="mb-8">
                    <h5 class="text-[10px] font-black text-white uppercase tracking-widest">${title}</h5>
                    <p class="text-[8px] font-bold text-slate-500 uppercase tracking-tighter mt-1">${subtitle}</p>
                </div>
                <div class="${isDoughnut ? 'h-[220px]' : 'h-[180px]'} w-full relative">
                    <canvas id="chart-${id}"></canvas>
                </div>
            </div>
        `;

        const initDoughnut = (id, items, colors) => {
            const el = document.getElementById(`chart-${id}`);
            if (!el || !items || items.length === 0) return;
            window.charts[id] = new Chart(el, {
                type: 'doughnut',
                data: {
                    labels: items.map(i => i.Label),
                    datasets: [{
                        data: items.map(i => i.Value),
                        backgroundColor: colors,
                        borderWidth: 0,
                        hoverOffset: 12
                    }]
                },
                options: {
                    cutout: '80%',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: 'bottom', labels: { color: 'rgba(255,255,255,0.4)', padding: 15, font: { size: 8, weight: 'bold' }, usePointStyle: true, boxWidth: 5 } },
                        datalabels: { color: '#fff', font: { weight: 'bold', size: 10 }, formatter: (v) => v > 0 ? v : '' }
                    }
                }
            });
        };

        const initBar = (id, items, color) => {
            const el = document.getElementById(`chart-${id}`);
            if (!el || !items || items.length === 0) return;
            window.charts[id] = new Chart(el, {
                type: 'bar',
                data: {
                    labels: items.map(i => i.Label),
                    datasets: [{
                        data: items.map(i => i.Value),
                        backgroundColor: color,
                        borderRadius: 8,
                        barThickness: 8
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    layout: { padding: { right: 35 } },
                    scales: {
                        x: { display: false },
                        y: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 8, weight: 'bold' } } }
                    },
                    plugins: {
                        legend: { display: false },
                        datalabels: { anchor: 'end', align: 'right', color: color, font: { weight: 'bold', size: 10 } }
                    }
                }
            });
        };

        const initLine = (id, items, color) => {
            const el = document.getElementById(`chart-${id}`);
            if (!el || !items || items.length === 0) return;
            window.charts[id] = new Chart(el, {
                type: 'line',
                data: {
                    labels: items.map(i => i.Label),
                    datasets: [{
                        data: items.map(i => i.Value),
                        borderColor: color,
                        backgroundColor: color.replace('1)', '0.1)'),
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointBackgroundColor: color
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: { grid: { display: false }, ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 8 } } },
                        y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'rgba(255,255,255,0.3)', font: { size: 8 } } }
                    },
                    plugins: {
                        legend: { display: false },
                        datalabels: { align: 'top', color: '#fff', font: { size: 8, weight: 'bold' } }
                    }
                }
            });
        };

        const paletBlue = ['#3B82F6', '#60A5FA', '#93C5FD', '#1D4ED8', '#1E3A8A'];
        const paletRed = ['#F85149', '#FF7E78', '#FFB1AD', '#32343E', '#191B24'];

        if (globalContainer && dataGlobal) {
            globalContainer.innerHTML = `
                ${renderChartCard('g-makes', 'Marcas Líderes', 'Demanda nacional', false)}
                ${renderChartCard('g-models', 'Modelos Hot', 'Interés detectado', false)}
                ${renderChartCard('g-types', 'Categorías', 'Segmentos preferidos')}
                ${renderChartCard('g-fuel', 'Energía', 'Preferencia nacional')}
            `;
            initBar('g-makes', dataGlobal.makes, '#3B82F6');
            initBar('g-models', dataGlobal.models, '#60A5FA');
            initDoughnut('g-types', dataGlobal.types, paletBlue);
            initDoughnut('g-fuel', dataGlobal.fuels, paletBlue);
        }

        if (agencyContainer && dataAgency) {
            agencyContainer.innerHTML = `
                ${renderChartCard('a-makes', 'Tus Marcas', 'Rendimiento local', false)}
                ${renderChartCard('a-models', 'Tus Modelos', 'Clicks por unidad', false)}
                ${renderChartCard('a-types', 'Tus Segmentos', 'Interés en stock')}
                ${renderChartCard('a-fuel', 'Tus Motores', 'Preferencia local')}
                <div class="md:col-span-2">
                    ${renderChartCard('a-years', 'Antigüedad Solicitada', 'Preferencias de modelos por año')}
                </div>
            `;
            initBar('a-makes', dataAgency.makes, '#F85149');
            initBar('a-models', dataAgency.models, '#FF7E78');
            initDoughnut('a-types', dataAgency.types, paletRed);
            initDoughnut('a-fuel', dataAgency.fuels, paletRed);
            initDoughnut('a-years', dataAgency.years, paletRed);
        }

        const temporalContainer = document.getElementById('stats-temporal-container');
        if (temporalContainer && dataTemporal) {
            temporalContainer.innerHTML = `
                ${renderChartCard('t-hour', 'Horas de Mayor Actividad', 'Consumo por franja horaria', false)}
                ${renderChartCard('t-week', 'Distribución Semanal', 'Días de mayor tráfico', false)}
                ${renderChartCard('t-month', 'Métricas Mensuales', 'Evolución estacional', false)}
                ${renderChartCard('t-year', 'Tendencia Anual', 'Crecimiento histórico', false)}
            `;
            initLine('t-hour', dataTemporal.hourly, 'rgba(234, 179, 8, 1)'); // Yellow
            initLine('t-week', dataTemporal.weekly, 'rgba(234, 179, 8, 1)');
            initLine('t-month', dataTemporal.monthly, 'rgba(234, 179, 8, 1)');
            initLine('t-year', dataTemporal.annual, 'rgba(234, 179, 8, 1)');
        }

    } catch (e) {
        console.error("Error rendering Control Room stats:", e);
    }
};

ui.deleteVehicle = async (id) => {
    const { token } = ui.getAuth();
    if (!confirm('¿Estás seguro de ELIMINAR esta publicación?')) return;
    try {
        const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) renderDashboard();
    } catch (e) { alert('Error de conexión'); }
};

ui.submitOnboarding = async (type) => {
    const { userId, token } = ui.getAuth();
    try {
        const res = await fetch('/api/auth/onboarding', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, type })
        });
        const data = await res.json();
        if (data.success) {
            // Actualizar sesión local con el nuevo AgencyId y Rol
            const rawUser = localStorage.getItem('user');
            const session = JSON.parse(rawUser);
            // El backend devuelve user: { id, email, role, agencyId }
            session.user = data.user;
            session.token = data.token;
            localStorage.setItem('user', JSON.stringify(session));

            alert('✅ Perfil configurado con éxito');
            window.location.reload();
        } else {
            alert('Error al configurar el perfil: ' + (data.error || 'Desconocido'));
        }
    } catch (e) {
        console.error(e);
        alert('Error de conexión al configurar perfil');
    }
};

ui.renderSuperAdminDashboard = async () => {
    const { token } = ui.getAuth();
    const list = document.getElementById('inventory-list');
    const nameEl = document.getElementById('dashboard-agency-name');

    if (nameEl) nameEl.innerText = "Control Maestro";

    const roleTitle = document.getElementById('dashboard-agency-name');
    const roleLabel = document.querySelector('p.text-slate-400');
    const navTitle = document.querySelector('h1.font-headline');

    if (roleTitle) roleTitle.innerText = "PANEL DE CONTROL MAESTRO";
    if (roleLabel) roleLabel.innerText = "Protocolos de Supervisión Global";
    if (navTitle) navTitle.innerText = "SISTEMA INTEGRAL";

    const adsBtn = document.getElementById('nav-side-view-ads');
    if (adsBtn) { adsBtn.classList.remove('hidden'); adsBtn.classList.add('flex'); }

    const bottomAdsBtn = document.getElementById('nav-bottom-view-ads');
    if (bottomAdsBtn) { bottomAdsBtn.classList.remove('hidden'); bottomAdsBtn.classList.add('flex'); }

    const headerBtn = document.querySelector('header button[onclick="ui.showView(\'view-add\')"]');
    if (headerBtn) {
        headerBtn.innerHTML = '<span class="material-symbols-outlined">person_add</span> NUEVO USUARIO';
        headerBtn.onclick = () => ui.showCreateUserModal();
        headerBtn.style.display = 'flex'; // Asegurar que sea visible
    }

    // Ocultar Tabs de inventario
    const tabsContainer = document.querySelector('.tab-btn')?.parentElement;
    if (tabsContainer) tabsContainer.style.display = 'none';

    try {
        const [resStats, resAgencies, resUsers] = await Promise.all([
            fetch('/api/superadmin/global-stats', { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch('/api/superadmin/agencies', { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch('/api/superadmin/users', { headers: { 'Authorization': `Bearer ${token}` } })
        ]);

        const data = await resStats.json();
        const agenciesData = await resAgencies.json();
        const usersData = await resUsers.json();

        // Actualizar Card 1: Agencias Totales
        const statTotal = document.getElementById('stat-total');
        if (statTotal) statTotal.innerText = data.agencies.TotalAgencies;

        // Actualizar Card 2: Recaudación
        const statValue = document.getElementById('stat-value');
        if (statValue) {
            statValue.innerHTML = `
                <span class="text-[10px] font-black text-blue-400 uppercase tracking-widest">Recaudación Total</span>
                <span class="text-2xl font-headline font-black text-white tracking-tighter">${ui.formatCurrency(data.revenue.TotalRevenue, 'ARS')}</span>
            `;
        }

        // Actualizar Card 3: Agencias Activas
        const dynamicLabel = document.getElementById('dynamic-label');
        if (dynamicLabel) dynamicLabel.innerText = "Agencias Activas";
        const dynamicContainer = document.getElementById('dynamic-value-container');
        if (dynamicContainer) {
            dynamicContainer.innerHTML = `
                <span class="text-4xl font-headline font-black text-white tracking-tighter">${data.agencies.ActiveAgencies}</span>
                <span class="material-symbols-outlined text-tertiary animate-pulse">verified</span>
            `;
        }

        // Card 4: Status Master
        const dashPlan = document.getElementById('dash-billing-plan');
        if (dashPlan) dashPlan.innerText = 'Master Mode';
        const dashDot = document.getElementById('dash-billing-dot');
        if (dashDot) dashDot.className = 'w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]';

        // Renderizar Lista de Agencias con Gestión de Cupos
        list.innerHTML = `
            <div class="mb-12">
                <div class="flex flex-col md:flex-row items-center justify-between gap-6 mb-10">
                    <div>
                        <h3 class="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-2">Gestión de Ecosistema Maestros</h3>
                        <p class="text-white/40 text-[9px] uppercase font-bold tracking-widest">${agenciesData.length} Entidades Identificadas en el Sistema</p>
                    </div>
                    <div class="relative w-full md:w-96 group">
                        <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-brand-red transition-colors">search</span>
                        <input type="text" id="agency-search" placeholder="BUSCAR AGENCIA O DESTACAMENTO..." 
                               class="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white text-[10px] font-bold uppercase tracking-widest focus:border-brand-red/50 focus:bg-white/[0.04] transition-all outline-none">
                    </div>
                </div>
                
                <!-- Lista Maestra de Agencias -->
                <div id="agencies-grid" class="grid grid-cols-1 gap-6">
                    ${renderAgencies(agenciesData)}
                </div>
            </div>
        `;

        // Evento de Búsqueda Local
        const searchInput = document.getElementById('agency-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toUpperCase();
                const filtered = agenciesData.filter(a => a.Name.toUpperCase().includes(term));
                document.getElementById('agencies-grid').innerHTML = renderAgencies(filtered);
            });
        }

        function renderAgencies(items) {
            return items.map(a => {
                const percent = Math.min(100, (a.CurrentSlots / Math.max(1, a.MaxSlots)) * 100);
                const statusColor = a.SubscriptionStatus === 'ACTIVE' ? 'text-tertiary' : 'text-red-500';
                const statusBg = a.SubscriptionStatus === 'ACTIVE' ? 'bg-tertiary/10' : 'bg-red-500/10';

                return `
                    <div class="glass-panel p-8 rounded-[2.5rem] border border-white/5 flex flex-col lg:flex-row justify-between items-center hover:bg-white/[0.03] transition-all gap-10 group">
                        <div class="flex items-center gap-6 flex-1 w-full lg:w-auto">
                            <div class="w-20 h-20 rounded-3xl bg-gradient-to-br from-blue-500/10 to-transparent border border-white/5 flex items-center justify-center text-blue-400 font-black text-3xl font-headline group-hover:scale-110 transition-transform shadow-2xl shadow-blue-500/10">${a.Name.charAt(0)}</div>
                            <div class="flex-1">
                                <div class="flex items-center gap-3 mb-2">
                                    <h4 class="font-headline font-black text-white uppercase text-lg tracking-tight">${a.Name}</h4>
                                    <span class="px-3 py-1 rounded-full ${statusBg} ${statusColor} text-[8px] font-black uppercase tracking-widest border border-white/5">${a.SubscriptionStatus === 'ACTIVE' ? 'Activa' : 'Expirada'}</span>
                                </div>
                                <div class="flex items-center gap-4 text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-4">
                                    <span class="flex items-center gap-1.5 text-blue-400"><span class="material-symbols-outlined text-[12px]">mail</span> ${a.AdminEmail || 'SIN EMAIL'}</span>
                                    <span class="flex items-center gap-1.5"><span class="material-symbols-outlined text-[12px]">calendar_today</span> Expira: ${a.NextBillingDate ? new Date(a.NextBillingDate).toLocaleDateString() : 'N/A'}</span>
                                    <span class="flex items-center gap-1.5"><span class="material-symbols-outlined text-[12px]">confirmation_number</span> Plan: ${a.CurrentPlanId || 'N/A'}</span>
                                </div>
                                <!-- Progress Bar -->
                                <div class="w-full max-w-sm h-1.5 bg-white/5 rounded-full overflow-hidden mb-2">
                                    <div class="h-full bg-gradient-to-r from-blue-500 to-tertiary rounded-full transition-all duration-1000" style="width: ${percent}%"></div>
                                </div>
                                <div class="flex justify-between w-full max-w-sm">
                                    <span class="text-[8px] text-white/30 font-black uppercase tracking-widest">Uso de Inventario</span>
                                    <span class="text-[8px] text-white/60 font-black uppercase tracking-widest">${a.CurrentSlots} / ${a.MaxSlots} Unidades</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex flex-col gap-4 w-full lg:w-auto">
                            <p class="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] text-center lg:text-right">Asignación Directa</p>
                            <div class="flex flex-wrap gap-2 justify-center lg:justify-end">
                                <button onclick="ui.assignAgencySlots(${a.Id}, 'PLAN_1', '${a.Name}')" class="h-12 px-6 rounded-2xl bg-surface-container-high border border-white/5 text-white text-[10px] font-black uppercase tracking-widest hover:bg-brand-red hover:shadow-[0_0_20px_rgba(248,81,73,0.3)] transition-all">Individual</button>
                                <button onclick="ui.assignAgencySlots(${a.Id}, 'PLAN_5', '${a.Name}')" class="h-12 px-6 rounded-2xl bg-surface-container-high border border-white/5 text-white text-[10px] font-black uppercase tracking-widest hover:bg-brand-red hover:shadow-[0_0_20px_rgba(248,81,73,0.3)] transition-all">P5</button>
                                <button onclick="ui.assignAgencySlots(${a.Id}, 'PLAN_15', '${a.Name}')" class="h-12 px-6 rounded-2xl bg-surface-container-high border border-white/5 text-white text-[10px] font-black uppercase tracking-widest hover:bg-brand-red hover:shadow-[0_0_20px_rgba(248,81,73,0.3)] transition-all">P15</button>
                                <button onclick="ui.assignAgencySlots(${a.Id}, 'PLAN_50', '${a.Name}')" class="h-12 px-6 rounded-2xl bg-surface-container-high border border-white/5 text-white text-[10px] font-black uppercase tracking-widest hover:bg-brand-red hover:shadow-[0_0_20px_rgba(248,81,73,0.3)] transition-all font-headline">MAX</button>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Control de Usuarios Maestro
        list.insertAdjacentHTML('beforeend', `
            <div class="mb-20">
                <div class="flex items-center gap-4 mb-10">
                    <span class="material-symbols-outlined text-brand-red text-3xl">key</span>
                    <div>
                        <h3 class="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-2">Control de Usuarios Maestro</h3>
                        <p class="text-white/40 text-[9px] uppercase font-bold tracking-widest">Visualización de Credenciales y Roles</p>
                    </div>
                </div>
                <div class="glass-panel overflow-hidden rounded-[2.5rem] border border-white/5 shadow-2xl">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="bg-white/5 text-[9px] font-black uppercase text-slate-500 tracking-widest">
                                <th class="p-8">Usuario / Email</th>
                                <th class="p-8">Rol de Sistema</th>
                                <th class="p-8">Entidad Asociada</th>
                                <th class="p-8 text-right">Estado Clave</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-white/5">
                            ${usersData.map(u => `
                                <tr class="hover:bg-white/[0.02] transition-colors group">
                                    <td class="p-8">
                                        <div class="flex flex-col">
                                            <span class="text-xs font-bold text-white tracking-tight">${u.Email}</span>
                                            <span class="text-[8px] text-slate-500 font-black mt-1 uppercase tracking-widest">Fecha Alta: ${new Date(u.CreatedAt).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td class="p-8">
                                        <span class="px-3 py-1 rounded-full ${u.Role === 'SUPERADMIN' ? 'bg-blue-500/10 text-blue-400' : 'bg-white/5 text-slate-400'} text-[8px] font-black uppercase tracking-widest border border-white/5">${u.Role}</span>
                                    </td>
                                    <td class="p-8 text-[10px] font-bold text-white/40 uppercase tracking-widest">${u.AgencyName || 'PORTAL DIRECTO'}</td>
                                    <td class="p-8 text-right">
                                        <div class="flex flex-col items-end">
                                            <span class="inline-flex items-center gap-1.5 text-[8px] font-black uppercase text-green-500 tracking-widest">
                                                <span class="material-symbols-outlined text-xs">verified_user</span> ENCRIPTADA (BCRYPT)
                                            </span>
                                            <span class="text-[7px] text-slate-500 mt-1 uppercase font-bold">SEGURIDAD NIVEL 10</span>
                                        </div>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        `);

        // Stats Finales
        list.insertAdjacentHTML('beforeend', `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-8 pb-32">
                <div class="glass-panel p-10 rounded-[2.5rem] border border-white/5 relative overflow-hidden group">
                    <span class="material-symbols-outlined absolute -right-6 -bottom-6 text-white/5 text-9xl group-hover:scale-110 transition-transform">inventory</span>
                    <h5 class="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-8">Protocolo de Inventario Global</h5>
                    <div class="space-y-6">
                        <div class="flex justify-between items-end border-b border-white/5 pb-2">
                            <span class="text-[10px] font-bold text-white/60 uppercase">Nivel Agencias (Público)</span>
                            <span class="text-2xl font-headline font-black text-white">${(data.agencies.ActiveAgencyVehicles || 0).toLocaleString()}</span>
                        </div>
                        <div class="flex justify-between items-end border-b border-white/5 pb-2">
                            <span class="text-[10px] font-bold text-white/60 uppercase">Nivel Particulares</span>
                            <span class="text-2xl font-headline font-black text-white">${(data.particulares.ActiveParticularVehicles || 0).toLocaleString()}</span>
                        </div>
                    </div>
                </div>
                <div class="glass-panel p-10 rounded-[2.5rem] border border-white/5 flex flex-col justify-center items-center text-center relative overflow-hidden group">
                    <span class="material-symbols-outlined absolute -right-6 -bottom-6 text-white/5 text-9xl group-hover:scale-110 transition-transform">group</span>
                    <p class="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Comunidad Particular</p>
                    <h3 class="text-7xl font-headline font-black text-white tracking-tighter">${(data.particulares.TotalParticulares || 0).toLocaleString()}</h3>
                    <p class="text-[8px] text-tertiary font-black uppercase mt-4 tracking-widest animate-pulse">Usuarios Identificados</p>
                </div>
            </div>
        `);

    } catch (e) {
        console.error("Error loading SuperAdmin Dash:", e);
        list.innerHTML = `<div class="p-10 text-brand-red font-black text-[10px] uppercase text-center tracking-widest">Error de acceso al panel maestro: ${e.message}</div>`;
    }
};

ui.assignAgencySlots = async (agencyId, planId, name) => {
    if (!confirm(`¿Asignar el ${planId} a "${name}"? Esto activará su cuenta inmediatamente.`)) return;

    const { token } = ui.getAuth();
    try {
        const res = await fetch('/api/superadmin/assign-slots', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ agencyId, planId })
        });
        const data = await res.json();
        if (data.success) {
            alert(`✅ El plan ${planId} fue asignado a ${name} con éxito.`);
            ui.renderSuperAdminDashboard();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (e) {
        alert('Error de conexión al asignar cupos');
    }
};

ui.checkout = async (planId) => {
    const { agencyId, token } = ui.getAuth();
    try {
        const res = await fetch('/api/payments/create-preference', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ agencyId, planId })
        });
        const data = await res.json();
        if (data.init_point) window.location.href = data.init_point;
        else alert('Error al crear preferencia');
    } catch (e) {
        alert('Error al conectar con Mercado Pago');
    }
};

ui.renderBilling = async () => {
    const { agencyId, token, role } = ui.getAuth();

    if (role === 'SUPERADMIN') {
        const statusBadge = document.getElementById('billing-status-badge');
        if (statusBadge) {
            statusBadge.innerHTML = `<div class="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div> Master Mode`;
            statusBadge.className = `inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-black uppercase tracking-widest`;
        }
        const planNameEl = document.getElementById('billing-current-plan');
        if (planNameEl) planNameEl.innerText = 'Sistema Global';
        document.getElementById('billing-slots-text').innerText = 'ILIMITADO';
        document.getElementById('billing-slots-bar').style.width = `100%`;
        return;
    }

    try {
        const res = await fetch(`/api/admin/agency/${agencyId}`, { headers: { 'Authorization': `Bearer ${token}` } });
        if (!res.ok) throw new Error('Error al obtener datos de agencia');
        const agency = await res.json();

        // Update Status
        const statusBadge = document.getElementById('billing-status-badge');
        const isActive = (agency.SubscriptionStatus === 'ACTIVE');
        if (statusBadge) {
            statusBadge.innerHTML = `<div class="w-1.5 h-1.5 rounded-full ${isActive ? 'bg-tertiary animate-pulse' : 'bg-red-500'}"></div> ${isActive ? 'Activa' : 'Inactiva'}`;
            statusBadge.className = `inline-flex items-center gap-2 px-3 py-1 rounded-full ${isActive ? 'bg-tertiary/20 text-tertiary' : 'bg-red-500/20 text-red-500'} text-[10px] font-black uppercase tracking-widest`;
        }

        // Update Next Billing Date
        if (agency.NextBillingDate) {
            const date = new Date(agency.NextBillingDate);
            document.getElementById('billing-next-date').innerText = date.toLocaleDateString();
        }

        // Update Slots
        const currentRes = await fetch(`/api/admin/inventory?agencyId=${agencyId}`, { headers: { 'Authorization': `Bearer ${token}` } });
        const currentVehicles = await currentRes.json();
        const activeCount = currentVehicles.filter(v => v.Status !== 'ARCHIVED').length;
        const maxSlots = agency.MaxSlots || 0;

        document.getElementById('billing-slots-text').innerText = `${activeCount} / ${maxSlots} AUTOS`;
        const percent = Math.min(100, (activeCount / Math.max(1, maxSlots)) * 100);
        document.getElementById('billing-slots-bar').style.width = `${percent}%`;

        // Update Current Plan Name
        const planMap = { 'PLAN_1': 'Individual', 'PLAN_5': 'Pack 5', 'PLAN_15': 'Pack 15', 'PLAN_50': 'Pack 50' };
        const planNameEl = document.getElementById('billing-current-plan');
        if (planNameEl) planNameEl.innerText = planMap[agency.CurrentPlanId] || 'Sin Plan';

    } catch (e) { console.error("Error rendering billing details:", e); }
};

ui.showCreateUserModal = () => {
    // Inyectar Modal en el body si no existe
    let modal = document.getElementById('super-admin-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'super-admin-modal';
        modal.className = 'fixed inset-0 z-[100] flex items-center justify-center p-4 bg-surface/90 backdrop-blur-xl hidden';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="glass-panel w-full max-w-xl p-10 rounded-[3rem] border border-white/10 relative shadow-2xl animate-in fade-in zoom-in duration-300">
            <button onclick="document.getElementById('super-admin-modal').classList.add('hidden')" class="absolute top-8 right-8 text-white/20 hover:text-white transition-colors">
                <span class="material-symbols-outlined text-3xl">close</span>
            </button>
            
            <h3 class="font-headline font-black text-3xl text-white uppercase tracking-tighter mb-2">Nuevo Operador</h3>
            <p class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-10">Alta Directa de Usuario en el Sistema</p>
            
            <form id="form-create-user" class="space-y-6">
                <div>
                    <label class="block text-[9px] font-black text-white/40 uppercase tracking-[0.3em] mb-3">Rol del Usuario</label>
                    <div class="grid grid-cols-2 gap-4">
                        <label class="cursor-pointer">
                            <input type="radio" name="role" value="ADMIN" checked class="peer hidden" onchange="document.getElementById('agency-field').style.display = 'block'">
                            <div class="p-4 rounded-2xl border border-white/5 bg-white/[0.02] peer-checked:border-brand-red peer-checked:bg-brand-red/10 text-center transition-all">
                                <span class="material-symbols-outlined block mb-2">store</span>
                                <span class="text-[10px] font-black text-white uppercase tracking-widest">Agencia</span>
                            </div>
                        </label>
                        <label class="cursor-pointer">
                            <input type="radio" name="role" value="PARTICULAR" class="peer hidden" onchange="document.getElementById('agency-field').style.display = 'none'">
                            <div class="p-4 rounded-2xl border border-white/5 bg-white/[0.02] peer-checked:border-brand-red peer-checked:bg-brand-red/10 text-center transition-all">
                                <span class="material-symbols-outlined block mb-2">person</span>
                                <span class="text-[10px] font-black text-white uppercase tracking-widest">Particular</span>
                            </div>
                        </label>
                    </div>
                </div>

                <div id="agency-field">
                    <label class="block text-[9px] font-black text-white/40 uppercase tracking-[0.3em] mb-3">Nombre de la Agencia</label>
                    <input type="text" name="agencyName" placeholder="ZARATE AUTOS S.A." class="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white text-[10px] font-bold tracking-widest focus:border-brand-red/50 outline-none">
                </div>

                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label class="block text-[9px] font-black text-white/40 uppercase tracking-[0.3em] mb-3">Email de Acceso</label>
                        <input type="email" name="email" required placeholder="admin@ejemplo.com" class="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white text-[10px] font-bold tracking-widest focus:border-brand-red/50 outline-none">
                    </div>
                    <div>
                        <label class="block text-[9px] font-black text-white/40 uppercase tracking-[0.3em] mb-3">Contraseña Temporal</label>
                        <input type="text" name="password" required value="Zarate2026!" class="w-full h-14 bg-white/[0.03] border border-white/10 rounded-2xl px-6 text-white text-[10px] font-bold tracking-widest focus:border-brand-red/50 outline-none">
                    </div>
                </div>

                <button type="submit" class="w-full h-16 bg-brand-red rounded-full text-white font-headline font-black uppercase tracking-widest text-xs shadow-2xl hover:scale-[1.02] active:scale-95 transition-all mt-8">
                    Finalizar Alta de Usuario
                </button>
            </form>
        </div>
    `;

    modal.classList.remove('hidden');

    document.getElementById('form-create-user').addEventListener('submit', ui.submitCreateUser);
};

ui.submitCreateUser = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    const { token } = ui.getAuth();

    try {
        const res = await fetch('/api/superadmin/create-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (result.success) {
            alert('✅ Usuario creado y activado correctamente.');
            document.getElementById('super-admin-modal').classList.add('hidden');
            ui.renderSuperAdminDashboard();
        } else {
            alert('Error: ' + result.error);
        }
    } catch (e) {
        alert('Error al conectar con el servidor.');
    }
};

ui.renderAds = async () => {
    const { token } = ui.getAuth();
    const list = document.getElementById('ads-list');
    if (!list) return;

    try {
        const res = await fetch('/api/superadmin/advertisements', { headers: { 'Authorization': `Bearer ${token}` } });
        const ads = await res.json();

        // Cargar Configuración de Frecuencia
        const resConf = await fetch('/api/superadmin/advertisements/settings', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const confData = await resConf.json();
        if (confData.frequency) document.getElementById('ad-freq-input').value = confData.frequency;

        list.innerHTML = ads.map(a => {
            const isExpired = a.IsExpired === 1;
            const expDate = new Date(a.ExpirationDate).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });

            return `
            <div class="glass-panel p-6 rounded-2xl border ${isExpired ? 'border-red-500/30 bg-red-500/5' : 'border-white/5'} flex flex-col md:flex-row gap-6 items-center relative">
                <div class="w-full md:w-32 h-20 rounded-xl overflow-hidden bg-black flex-shrink-0">
                    <img src="${a.ImageUrl.startsWith('http') ? a.ImageUrl : a.ImageUrl}" class="w-full h-full object-cover ${isExpired ? 'grayscale opacity-50' : ''}">
                </div>
                <div class="flex-1 text-center md:text-left space-y-2">
                    <h4 class="font-headline font-bold text-white uppercase tracking-widest">${a.AdvertiserName || 'Anunciante Anónimo'}</h4>
                    <p class="text-[9px] text-slate-500 truncate max-w-sm">${a.LinkUrl || 'Sin Link'}</p>
                    <div class="flex flex-wrap gap-4 items-center justify-center md:justify-start pt-1">
                        <span class="text-[9px] uppercase font-bold tracking-widest text-[#fe554d] flex items-center gap-1"><span class="material-symbols-outlined text-xs">visibility</span> ${a.ViewsCount || 0}</span>
                        <span class="text-[9px] uppercase font-bold tracking-widest text-[#fe554d] flex items-center gap-1"><span class="material-symbols-outlined text-xs">ads_click</span> ${a.ClicksCount || 0}</span>
                        <span class="text-[9px] uppercase font-bold tracking-widest ${isExpired ? 'text-red-500' : 'text-slate-400'}">Exp: ${expDate}</span>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="ui.toggleAd(${a.Id})" class="px-4 py-2 rounded-full ${a.IsActive ? 'bg-[#fe554d]/20 text-[#fe554d]' : 'bg-white/5 text-slate-500'} text-[9px] font-black uppercase tracking-widest transition-all">
                        ${a.IsActive ? 'Activa' : 'Inactiva'}
                    </button>
                    ${isExpired ? `
                        <button onclick="ui.renewAd(${a.Id})" title="Renovar 1 mes" class="w-10 h-10 flex items-center justify-center rounded-full bg-green-500/20 text-green-500 hover:bg-green-500 hover:text-white transition-all text-sm material-symbols-outlined">autorenew</button>
                    ` : ''}
                    <button onclick="ui.openEditAdModal(${a.Id}, '${(a.AdvertiserName || '').replace(/'/g, "\\'")}', '${(a.LinkUrl || '').replace(/'/g, "\\'")}')" class="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-white hover:bg-white/20 transition-all text-sm material-symbols-outlined">edit</button>
                    <button onclick="ui.deleteAd(${a.Id})" class="w-10 h-10 flex items-center justify-center rounded-full bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white transition-all text-sm material-symbols-outlined">delete</button>
                </div>
            </div>
            `;
        }).join('') || '<p class="text-slate-500 text-center text-[10px] uppercase font-bold tracking-widest py-10">Sin publicidades registradas.</p>';

    } catch (e) {
        console.error(e);
        list.innerHTML = '<p class="text-red-500 text-center">Error al cargar listado</p>';
    }
};

ui.submitAd = async (e) => {
    e.preventDefault();
    const { token } = ui.getAuth();
    const imgFile = document.getElementById('ad-image-file').files[0];
    const AdvertiserName = document.getElementById('ad-name').value;
    const LinkUrl = document.getElementById('ad-link').value;

    if (!imgFile) return alert('Selecciona una imagen.');

    // Convert to Base64
    const reader = new FileReader();
    reader.onload = async (event) => {
        const imageBase64 = event.target.result;

        try {
            const res = await fetch('/api/superadmin/advertisements', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ AdvertiserName, imageBase64, LinkUrl })
            });
            const data = await res.json();
            if (data.success) {
                document.getElementById('form-add-ad').reset();
                document.getElementById('modal-add-ad').classList.add('hidden');
                ui.renderAds();
            } else {
                alert('Error del servidor: ' + (data.error || 'Desconocido'));
            }
        } catch (err) {
            alert('Error al publicar');
        }
    };
    reader.readAsDataURL(imgFile);
};

ui.toggleAd = async (id) => {
    const { token } = ui.getAuth();
    try {
        const res = await fetch(`/api/superadmin/advertisements/${id}/toggle`, { method: 'PUT', headers: { 'Authorization': `Bearer ${token}` } });
        if (res.ok) ui.renderAds();
    } catch (e) { }
};

ui.openEditAdModal = (id, name, link) => {
    document.getElementById('edit-ad-id').value = id;
    document.getElementById('edit-ad-name').value = name;
    document.getElementById('edit-ad-link').value = link;
    document.getElementById('modal-edit-ad').classList.remove('hidden');
};

ui.submitEditAd = async (e) => {
    e.preventDefault();
    const { token } = ui.getAuth();
    const id = document.getElementById('edit-ad-id').value;
    const AdvertiserName = document.getElementById('edit-ad-name').value;
    const LinkUrl = document.getElementById('edit-ad-link').value;

    try {
        const res = await fetch(`/api/superadmin/advertisements/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ AdvertiserName, LinkUrl })
        });
        if (res.ok) {
            document.getElementById('modal-edit-ad').classList.add('hidden');
            ui.renderAds();
        }
    } catch (err) { }
};

ui.renewAd = async (id) => {
    if (!confirm('¿Deseas registrar un nuevo pago y renovar esta publicidad por 1 mes exacto desde hoy?')) return;
    const { token } = ui.getAuth();
    try {
        const res = await fetch(`/api/superadmin/advertisements/${id}/renew`, {
            method: 'PUT',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) ui.renderAds();
    } catch (err) { }
};

ui.deleteAd = async (id) => {
    if (!confirm('¿Eliminar definitivamente esta publicidad?')) return;
    const { token } = ui.getAuth();
    const res = await fetch(`/api/superadmin/advertisements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) ui.renderAds();
};

ui.saveAdFrequency = async () => {
    const { token } = ui.getAuth();
    const val = document.getElementById('ad-freq-input').value;
    try {
        const res = await fetch('/api/superadmin/advertisements/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ frequency: val })
        });
        const data = await res.json();
        if (data.success) {
            alert('Frecuencia actualizada correctamente');
        } else {
            alert('Error: ' + data.error);
        }
    } catch (e) {
        alert('Error conectando al servidor');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    const auth = ui.getAuth();
    if (!auth.token) { window.location.href = './login.html'; return; }

    // SI NO TIENE AGENCYID Y NO ES SUPERADMIN -> ONBOARDING OBLIGATORIO
    if (!auth.agencyId && auth.role !== 'SUPERADMIN') {
        ui.showView('view-onboarding');
    } else {
        ui.setTab('ACTIVOS');
    }
    const form = document.getElementById('form-add-vehicle');
    if (form) form.addEventListener('submit', ui.submitVehicle);

    ['add-price', 'add-purchase-price'].forEach(id => {
        const input = document.getElementById(id + '-display');
        if (input) input.addEventListener('input', (e) => {
            const val = e.target.value.replace(/[^0-9]/g, '');
            document.getElementById(id).value = val;
            e.target.value = ui.formatCurrency(val, document.getElementById('add-currency').value);
        });
    });

    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'success') {
        alert('¡Pago procesado con éxito! Tu plan ha sido actualizado.');
        window.history.replaceState({}, document.title, window.location.pathname);
    }
    if (params.get('payment') === 'error') {
        alert('Hubo un error al procesar el pago.');
        window.history.replaceState({}, document.title, window.location.pathname);
    }
});
