const leftInput = document.getElementById('left-input');
const rightInput = document.getElementById('right-input');
const leftRateDisplay = document.getElementById('left-rate-info');
const rightRateDisplay = document.getElementById('right-rate-info');
const buyDisplay = document.getElementById('buy-val');
const sellDisplay = document.getElementById('sell-val');
const errorDisplay = document.getElementById('error-msg');

let myApiKey = "ab633015e43bc427312f93fc";
let baseCurrency = 'RUB';
let targetCurrency = 'USD';
let selectedBank = 'NEW';
let currentRate = 1;


function updateValues(side) {
    if (baseCurrency === targetCurrency) {
        currentRate = 1;
        calculate(1, side);
        return;
    }

    const url = `https://v6.exchangerate-api.com/v6/${myApiKey}/pair/${baseCurrency}/${targetCurrency}`;

    fetch(url)
        .then(res => res.json())
        .then(data => {
            if (data.result === "success") {
                currentRate = data.conversion_rate;
                localStorage.setItem(baseCurrency + "_" + targetCurrency, currentRate);
                if (errorDisplay) errorDisplay.innerText = "";
                calculate(currentRate, side);
            } else {
                handleOffline(side);
            }
        })
        .catch(() => {
            handleOffline(side);
        });
}


function handleOffline(side) {
    if (errorDisplay) {
        errorDisplay.innerText = "İnternet yoxdur, cari məlumatlar göstərilmir!";
        errorDisplay.style.color = "red";
    }
    const saved = localStorage.getItem(baseCurrency + "_" + targetCurrency);
    if (saved) {
        currentRate = +saved;
        calculate(currentRate, side);
    }
}


function calculate(rate, side) {
    const invRate = 1 / rate;
    leftRateDisplay.innerText = `1 ${baseCurrency} = ${rate.toFixed(4)} ${targetCurrency}`;
    rightRateDisplay.innerText = `1 ${targetCurrency} = ${invRate.toFixed(4)} ${baseCurrency}`;

    let valL = +leftInput.value || 0;
    let valR = +rightInput.value || 0;

    if (side === 'left') {
        rightInput.value = (valL * rate).toFixed(4);
    } else {
        leftInput.value = (valR * invRate).toFixed(4);
    }

    
    let margin = 1.02; 
    if (selectedBank === "ABC") margin = 1.01;
    else if (selectedBank === "AME") margin = 1.015;
    else if (selectedBank === "RED") margin = 1.005;

    buyDisplay.innerText = (rate * margin).toFixed(4);
    sellDisplay.innerText = (rate * (margin - 0.02)).toFixed(4);
}


function handleInput(e) {
    let input = e.target;
    let start = input.selectionStart; 
    let val = input.value;

    
    val = val.replace(',', '.').replace(/[^0-9.]/g, '');

    
    let dots = val.split('.');
    if (dots.length > 2) {
        val = dots[0] + '.' + dots.slice(1).join('');
    }

    
    if (+val > 10000) {
        val = "10000";
    }

    
    if (input.value !== val) {
        input.value = val;
        input.setSelectionRange(start, start);
    }

    let side = (input.id === 'left-input') ? 'left' : 'right';
    updateValues(side);
}


leftInput.addEventListener('input', handleInput);
rightInput.addEventListener('input', handleInput);


document.querySelectorAll('.currency-selectors button').forEach(btn => {
    btn.addEventListener('click', function () {
        btn.parentElement.querySelectorAll('button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        if (btn.parentElement.id === "left-currency") baseCurrency = btn.innerText;
        else targetCurrency = btn.innerText;
        updateValues('left');
    });
});


document.querySelectorAll('.bank-selectors button').forEach(btn => {
    btn.addEventListener('click', function () {
        document.querySelectorAll('.bank-selectors button').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedBank = btn.id; 
        updateValues('left');
    });
});


updateValues('left');