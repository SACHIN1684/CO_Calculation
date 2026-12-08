(function () {
    const cfg = window.CO_BLUEPRINT_CONFIG;
    if (!cfg) return;

    const QUESTIONS = cfg.questions;
    const COS = ["CO1", "CO2", "CO3", "CO4", "CO5"];
    const OR_SET = new Set(cfg.orQuestions || []);
    const OPTIONAL_DEDUCTION = Number(cfg.optionalDeduction || 0);

    let selectedCOs = {};
    let questionMarks = {};
    let coWeights = { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 };

    function loadInitialState() {
        if (cfg.storageMode === "bundle") {
            const raw = JSON.parse(localStorage.getItem(cfg.pageId) || "null") || {};
            selectedCOs = raw.selectedCOs || {};
            questionMarks = raw.questionMarks || {};
            coWeights = raw.coWeights || { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 };
        } else {
            selectedCOs = JSON.parse(localStorage.getItem(`selectedCOs_${cfg.pageId}`) || "null") || {};
            questionMarks = JSON.parse(localStorage.getItem(`questionMarks_${cfg.pageId}`) || "null") || {};
            coWeights = JSON.parse(localStorage.getItem(`coWeights_${cfg.pageId}`) || "null") || { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 };
        }
        applyDefaultMarksIfEmpty();
    }

    function applyDefaultMarksIfEmpty() {
        QUESTIONS.forEach(q => {
            if (questionMarks[q] === undefined || questionMarks[q] === null) {
                questionMarks[q] = cfg.defaultMarks[q] ?? 0;
            }
        });
    }

    function getQuestionMarkValue(q) {
        const sel = document.querySelector(`tr[data-question='${q}'] select`);
        return sel ? (parseInt(sel.value, 10) || 0) : (parseInt(questionMarks[q], 10) || 0);
    }

    function recomputeAllWeights() {
        coWeights = { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 };
        QUESTIONS.forEach(q => {
            const m = getQuestionMarkValue(q);
            questionMarks[q] = m;
            const co = selectedCOs[q];
            if (co && Object.prototype.hasOwnProperty.call(coWeights, co)) {
                coWeights[co] += m;
            }
        });
    }

    let pendingOrConflict = null;

    function hasOrPair() {
        return OR_SET.has("Q12") && OR_SET.has("Q13") && QUESTIONS.includes("Q12") && QUESTIONS.includes("Q13");
    }

    function getOrMismatch() {
        if (!hasOrPair()) return null;
        const c12 = selectedCOs["Q12"];
        const c13 = selectedCOs["Q13"];
        if (c12 && c13 && c12 !== c13) {
            return { c12, c13 };
        }
        return null;
    }

    function ensureOrMismatchBanner() {
        let banner = document.getElementById("orMismatchBanner");
        if (banner) return banner;
        const tableWrap = document.querySelector(".table-wrap");
        if (!tableWrap || !tableWrap.parentNode) return null;
        banner = document.createElement("div");
        banner.id = "orMismatchBanner";
        banner.className = "or-mismatch-banner";
        tableWrap.parentNode.insertBefore(banner, tableWrap.nextSibling);
        return banner;
    }

    function updateOrMismatchUI() {
        const mismatch = getOrMismatch();
        ["Q12", "Q13"].forEach(q => {
            const row = document.querySelector(`tr[data-question='${q}']`);
            const isConflictRow = Boolean(mismatch) || (pendingOrConflict && pendingOrConflict.question === q);
            if (row) row.classList.toggle("or-mismatch", isConflictRow);
        });
        const banner = ensureOrMismatchBanner();
        if (!banner) return;
        if (mismatch) {
            banner.innerHTML = `<i class="fas fa-exclamation-triangle" style="font-size:16px;flex-shrink:0;"></i><span>Q12 (<b>${mismatch.c12}</b>) and Q13 (<b>${mismatch.c13}</b>) COs are not the same! Both optional OR questions must have the same CO.</span>`;
            banner.classList.add("visible");
        } else if (pendingOrConflict) {
            const c = pendingOrConflict;
            banner.innerHTML = `<i class="fas fa-exclamation-triangle" style="font-size:16px;flex-shrink:0;"></i><span>${c.question} is on hold: <b>${c.attemptedCO}</b> is not the same as ${c.otherQ} (<b>${c.otherCO}</b>). Select <b>${c.otherCO}</b> for ${c.question}, or unselect ${c.otherQ} first.</span>`;
            banner.classList.add("visible");
        } else {
            banner.classList.remove("visible");
            banner.innerHTML = "";
        }
    }

    function syncPillVisuals() {
        QUESTIONS.forEach(q => {
            const row = document.querySelector(`tr[data-question='${q}']`);
            const activeCO = selectedCOs[q];
            const hasSel = Boolean(activeCO && COS.includes(activeCO));
            if (row) {
                row.classList.toggle("has-selection", hasSel);
            }
            COS.forEach(co => {
                const cb = document.querySelector(`input[data-question='${q}'][data-co='${co}']`);
                if (!cb) return;
                const isChecked = activeCO === co;
                cb.checked = isChecked;
                cb.disabled = false;
                const label = cb.closest(".co-pill-label");
                if (label) {
                    label.classList.toggle("checked", isChecked);
                }
            });
        });
        updateOrMismatchUI();
        updateProgressSummary();
    }

    function updateProgressSummary() {
        const mappedCount = Object.keys(selectedCOs).filter(q => COS.includes(selectedCOs[q])).length;
        const totalBlueprint = QUESTIONS.reduce((sum, q) => sum + getQuestionMarkValue(q), 0);
        const attemptable = Math.max(0, totalBlueprint - OPTIONAL_DEDUCTION);

        const countEl = document.getElementById("mappedCountLabel");
        const fillEl = document.getElementById("mappedProgressFill");
        const blueprintEl = document.getElementById("blueprintTotalVal");
        const attemptEl = document.getElementById("attemptTotalVal");
        const proceedBtn = document.getElementById("proceedBtn");

        if (countEl) {
            countEl.textContent = `${mappedCount} / ${QUESTIONS.length} Questions Mapped`;
            countEl.className = "progress-count" + (mappedCount === QUESTIONS.length ? " ready" : "");
        }
        if (fillEl) {
            fillEl.style.width = `${Math.round((mappedCount / QUESTIONS.length) * 100)}%`;
            fillEl.className = "progress-fill" + (mappedCount === QUESTIONS.length ? " ready" : "");
        }
        const mismatch = getOrMismatch();
        if (blueprintEl) blueprintEl.textContent = totalBlueprint;
        if (attemptEl) attemptEl.textContent = attemptable;
        if (proceedBtn) proceedBtn.classList.toggle("ready", mappedCount === QUESTIONS.length && !mismatch);
    }

    function persistData(extra) {
        if (cfg.storageMode === "bundle") {
            const payload = {
                selectedCOs,
                questionMarks,
                coWeights,
                resetPressed: "false",
                ...(extra || {})
            };
            localStorage.setItem(cfg.pageId, JSON.stringify(payload));
        } else {
            localStorage.setItem(`selectedCOs_${cfg.pageId}`, JSON.stringify(selectedCOs));
            localStorage.setItem(`questionMarks_${cfg.pageId}`, JSON.stringify(questionMarks));
            localStorage.setItem(`coWeights_${cfg.pageId}`, JSON.stringify(coWeights));
        }
    }

    function updateCOWeights() {
        const display = document.getElementById("coWeightage");
        if (!display) return;
        const totalBlueprint = Math.max(1, QUESTIONS.reduce((sum, q) => sum + getQuestionMarkValue(q), 0));

        let html = `
            <div class="weight-header">
                <h3><i class="fas fa-chart-pie" style="color:#7c3aed;margin-right:6px;"></i>Total CO Weightage</h3>
                <span style="font-size:12px;color:#64748b;font-weight:600;">Blueprint Total: ${totalBlueprint} marks</span>
            </div>
            <div class="co-cards-grid">
        `;

        COS.forEach((co, idx) => {
            const marks = coWeights[co] || 0;
            const pct = Math.round((marks / totalBlueprint) * 100);
            html += `
                <div class="co-weight-card c-${idx + 1} ${marks > 0 ? "has-marks" : ""}">
                    <div class="cw-top">
                        <span class="cw-tag">${co}</span>
                        <button type="button" class="cw-clear" onclick="resetCO('${co}')" title="Clear ${co}">
                            <i class="fas fa-times"></i> Reset
                        </button>
                    </div>
                    <div class="cw-marks">${marks} <span style="font-size:12px;font-weight:600;color:#64748b;">marks</span></div>
                    <div class="cw-sub">${pct}% of paper</div>
                    <div class="cw-bar"><div class="cw-bar-fill" style="width:${pct}%"></div></div>
                </div>
            `;
        });

        html += `</div>`;
        display.innerHTML = html;
    }

    window.saveSelections = function () {
        recomputeAllWeights();
        persistData();
        syncPillVisuals();
        updateCOWeights();
    };

    function animateSlide(labelEl, firstRect, rowEl, isReveal) {
        if (!labelEl || !firstRect) return;
        const lastRect = labelEl.getBoundingClientRect();
        const dx = firstRect.left - lastRect.left;

        if (isReveal && rowEl) {
            rowEl.classList.remove("just-revealed");
            void rowEl.offsetWidth;
            rowEl.classList.add("just-revealed");
            setTimeout(() => rowEl.classList.remove("just-revealed"), 280);
        }

        if (Math.abs(dx) < 2) return;
        labelEl.style.transition = "none";
        labelEl.style.transform = `translateX(${dx}px)`;
        void labelEl.offsetWidth;
        requestAnimationFrame(() => {
            labelEl.style.transition = "transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)";
            labelEl.style.transform = "translateX(0)";
            setTimeout(() => {
                labelEl.style.transition = "";
                labelEl.style.transform = "";
            }, 360);
        });
    }

    window.toggleSelection = function (question, co, checkbox) {
        const marks = getQuestionMarkValue(question);
        if (marks === 0) {
            alert("Please enter marks first.");
            checkbox.checked = false;
            return;
        }
        const labelEl = checkbox.closest(".co-pill-label");
        const rowEl = checkbox.closest("tr.q-row");

        if (checkbox.checked && hasOrPair() && (question === "Q12" || question === "Q13")) {
            const otherQ = question === "Q12" ? "Q13" : "Q12";
            const otherCO = selectedCOs[otherQ];
            if (otherCO && otherCO !== co) {
                checkbox.checked = false;
                pendingOrConflict = { question, attemptedCO: co, otherQ, otherCO };
                syncPillVisuals();
                alert(`CO of ${question} (${co}) and ${otherQ} (${otherCO}) is not the same! ${question} will remain on hold until you select ${otherCO} (or unselect ${otherQ} first).`);
                return;
            }
        }

        if (question === "Q12" || question === "Q13") {
            pendingOrConflict = null;
        }

        const firstRect = labelEl ? labelEl.getBoundingClientRect() : null;
        let wasReveal = false;

        if (checkbox.checked) {
            selectedCOs[question] = co;
        } else if (selectedCOs[question] === co) {
            delete selectedCOs[question];
            wasReveal = true;
        }
        window.saveSelections();
        animateSlide(labelEl, firstRect, rowEl, wasReveal);
    };

    window.resetCO = function (co) {
        pendingOrConflict = null;
        Object.keys(selectedCOs).forEach(q => {
            if (selectedCOs[q] === co) delete selectedCOs[q];
        });
        window.saveSelections();
    };

    window.resetAll = function () {
        pendingOrConflict = null;
        selectedCOs = {};
        questionMarks = {};
        coWeights = { CO1: 0, CO2: 0, CO3: 0, CO4: 0, CO5: 0 };
        applyDefaultMarksIfEmpty();
        document.querySelectorAll("tr[data-question] select").forEach(select => {
            const q = select.closest("tr").getAttribute("data-question");
            select.value = questionMarks[q] ?? 0;
        });
        window.saveSelections();
    };

    window.saveAndProceed = function () {
        const mappedCount = Object.keys(selectedCOs).filter(q => COS.includes(selectedCOs[q])).length;
        if (mappedCount < QUESTIONS.length) {
            alert(`Please map all ${QUESTIONS.length} questions to a CO before proceeding.`);
            const firstUnmapped = QUESTIONS.find(q => !selectedCOs[q]);
            if (firstUnmapped) {
                const row = document.querySelector(`tr[data-question='${firstUnmapped}']`);
                if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
            }
            return;
        }

        const mismatch = getOrMismatch();
        if (mismatch) {
            alert(`CO of Q12 (${mismatch.c12}) and Q13 (${mismatch.c13}) are not the same! Please assign the same CO to both Q12 and Q13.`);
            const q12Row = document.querySelector("tr[data-question='Q12']");
            if (q12Row) q12Row.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        recomputeAllWeights();
        if (cfg.storageMode === "split") {
            const usedCOs = COS.filter(co => (coWeights[co] || 0) > 0);
            localStorage.setItem("usedCOs", JSON.stringify(usedCOs));
            persistData();
        } else {
            persistData({ questionOrder: [...QUESTIONS] });
        }
        window.location.href = cfg.nextUrl;
    };

    window.mainPage = function () {
        window.location.href = "index.html";
    };

    function renderRows() {
        const tbody = document.getElementById("matrixBody");
        if (!tbody) return;
        const sectionHeaders = cfg.sectionHeaders || {};
        let rowsHtml = "";

        QUESTIONS.forEach(q => {
            if (sectionHeaders[q]) {
                rowsHtml += `<tr class="section-divider"><td colspan="7">${sectionHeaders[q]}</td></tr>`;
            }
            const orTag = OR_SET.has(q) ? `<span class="q-or-tag">OR</span>` : "";
            const val = questionMarks[q] ?? cfg.defaultMarks[q] ?? 0;
            const opts = Array.from({ length: 11 }, (_, i) =>
                `<option value="${i}" ${i === Number(val) ? "selected" : ""}>${i}</option>`
            ).join("");

            rowsHtml += `<tr class="q-row" data-question="${q}">`;
            rowsHtml += `<td class="q-cell">${q}${orTag}</td>`;
            rowsHtml += `<td><select class="marks-select" onchange="saveSelections()">${opts}</select></td>`;
            rowsHtml += `<td colspan="5" class="co-track-cell"><div class="co-track">`;
            COS.forEach((co, cIdx) => {
                rowsHtml +=
                    `<label class="co-pill-label co-${cIdx + 1}">` +
                    `<input type="checkbox" data-question="${q}" data-co="${co}" onchange="toggleSelection('${q}', '${co}', this)">` +
                    `<span>${co}</span></label>`;
            });
            rowsHtml += `</div></td>`;
            rowsHtml += `</tr>`;
        });

        tbody.innerHTML = rowsHtml;
    }

    function init() {
        loadInitialState();
        renderRows();
        recomputeAllWeights();
        syncPillVisuals();
        updateCOWeights();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
