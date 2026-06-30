document.querySelectorAll('.toggle-group').forEach(group => {
    group.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();

            group.querySelectorAll('.toggle-btn')
                .forEach(b => b.classList.remove('active'));

            btn.classList.add('active');
        });
    });
});

function getToggleVal(id) {
    const active = document.querySelector(`#${id} .toggle-btn.active`);
    return active ? parseInt(active.dataset.value) : 0;
}

function getSelectVal(id) {
    return parseInt(document.getElementById(id).value);
}

function getSliderVal(id) {
    return parseFloat(document.getElementById(id).value);
}

function collectFeatures() {
    return {
        gender: getToggleVal('gender'),
        seniorCitizen: getToggleVal('seniorCitizen'),
        partner: getToggleVal('partner'),
        dependents: getToggleVal('dependents'),
        phoneService: getToggleVal('phoneService'),
        paperlessBilling: getToggleVal('paperlessBilling'),

        multipleLines: getSelectVal('multipleLines'),
        internetService: getSelectVal('internetService'),
        onlineSecurity: getSelectVal('onlineSecurity'),
        onlineBackup: getSelectVal('onlineBackup'),
        deviceProtection: getSelectVal('deviceProtection'),
        techSupport: getSelectVal('techSupport'),
        streamingTV: getSelectVal('streamingTV'),
        streamingMovies: getSelectVal('streamingMovies'),
        contract: getSelectVal('contract'),
        paymentMethod: getSelectVal('paymentMethod'),

        tenure: getSliderVal('tenure'),
        monthlyCharges: getSliderVal('monthlyCharges'),
        totalCharges: getSliderVal('totalCharges')
    };
}

async function predict() {

    const f = collectFeatures();

    try {

        document.getElementById("resultPlaceholder").classList.add("hidden");
        document.getElementById("resultContent").classList.remove("hidden");
        document.getElementById("resultContent").innerHTML = `
            <div style="text-align:center;padding:40px;">
                <h3>🔄 Sedang memprediksi...</h3>
                <p>Mohon tunggu sebentar...</p>
            </div>
        `;

        const response = await fetch(`${window.location.origin}/predict`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(f)
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(`Server Error ${response.status}: ${text}`);
        }

        const result = await response.json();

        renderResult(result);

    } catch (error) {

        console.error("Predict Error:", error);

        document.getElementById("resultContent").innerHTML = `
            <div style="text-align:center;padding:40px;color:#ff4d6d;">
                <h2>❌ Gagal</h2>
                <p>${error.message}</p>
            </div>
        `;
    }
}
function renderResult(result) {

    const content = document.getElementById("resultContent");
    const probability = (result.probability * 100).toFixed(2);
    const churn = result.prediction === 1;

    content.innerHTML = `
        <div class="result-header">

            <div class="result-badge ${churn ? "badge-churn" : "badge-safe"}">
                ${churn ? "⚠️ CUSTOMER CHURN" : "✅ TIDAK CHURN"}
            </div>

            <p class="result-prob">
                Probabilitas Churn
            </p>

            <div class="prob-bar-wrap">
                <div class="prob-bar ${churn ? "churn" : "safe"}"
                     style="width:${probability}%">
                </div>
            </div>

            <h1 style="margin-top:18px;font-size:42px;color:#4f8eff;">
                ${probability}%
            </h1>

        </div>

        <div class="result-detail">

            <p>
                <strong>Status :</strong>
                ${churn ? "Berpotensi Churn" : "Tidak Churn"}
            </p>

            <br>

            <p>
                ${
                    churn
                    ?
                    "Pelanggan memiliki kemungkinan berhenti menggunakan layanan. Disarankan memberikan promo, diskon, atau program retensi pelanggan."
                    :
                    "Pelanggan diperkirakan tetap menggunakan layanan. Pertahankan kualitas pelayanan agar loyalitas pelanggan tetap tinggi."
                }
            </p>

        </div>
    `;
}

function resetForm() {

    document.querySelectorAll(".toggle-group").forEach(group => {
        group.querySelectorAll(".toggle-btn")
            .forEach(btn => btn.classList.remove("active"));

        group.querySelector(".toggle-btn").classList.add("active");
    });

    document.querySelectorAll("select").forEach(select => {
        select.selectedIndex = 0;
    });

    document.getElementById("tenure").value = 12;
    document.getElementById("monthlyCharges").value = 65;
    document.getElementById("totalCharges").value = 800;

    document.getElementById("tenureVal").textContent = "12";
    document.getElementById("monthlyVal").textContent = "$65";
    document.getElementById("totalVal").textContent = "$800";

    document.getElementById("resultPlaceholder").classList.remove("hidden");
    document.getElementById("resultContent").classList.add("hidden");
    document.getElementById("resultContent").innerHTML = "";
}