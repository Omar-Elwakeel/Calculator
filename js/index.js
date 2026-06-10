

  (function() {
    // العناصر
    const inputField = document.getElementById('calc-input');
    const previewSpan = document.getElementById('result-preview');

    // المتغيرات الأساسية
    let currentExpression = "";     // التعبير الحالي
    let lastValidResult = null;     // آخر نتيجة صحيحة
    let justEvaluated = false;      // هل تم الضغط على = مؤخراً؟

    // تحديث الشاشة
    function updateDisplay() {
      if (currentExpression === "") {
        inputField.value = "0";
      } else {
        inputField.value = currentExpression;
      }
      computePreview();
    }

    // تقييم سريع للعرض المباشر
    function computePreview() {
      if (!currentExpression || currentExpression.trim() === "") {
        previewSpan.textContent = "0";
        return;
      }
      const result = evaluateExpression(currentExpression);
      if (result !== null && !isNaN(result) && isFinite(result)) {
        let formatted = Number.isInteger(result) ? result.toString() : parseFloat(result.toFixed(8)).toString();
        previewSpan.textContent = `= ${formatted}`;
      } else {
        previewSpan.textContent = "⚠️ خطأ";
      }
    }

    // الدالة الأساسية لتقييم العمليات الحسابية بطريقة آمنة
    function evaluateExpression(expr) {
      if (!expr || expr.trim() === "") return null;
      try {
        // استبدال رموز العرض بالرموز الحقيقية للعمليات
        let jsExpr = expr.replace(/÷/g, '/').replace(/×/g, '*').replace(/−/g, '-');
        // السماح فقط بالأرقام والعمليات الأساسية والنقاط
        let sanitized = jsExpr.replace(/[^-()\d/*+.%]/g, '');
        if (sanitized.trim() === "") return null;
        
        // استخدام Function لتقييم آمن
        const compute = new Function('return (' + sanitized + ')');
        let rawResult = compute();
        if (typeof rawResult !== 'number' || !isFinite(rawResult)) return null;
        
        // معالجة أخطاء الفاصلة العائمة
        return parseFloat(rawResult.toFixed(10));
      } catch (err) {
        return null;
      }
    }

    // تحديث التعبير
    function setExpression(newExpr) {
      currentExpression = newExpr;
      updateDisplay();
    }

    // معالجة الإدخال (أرقام، عمليات)
    function handleInput(value, isOperator = false) {
      // حالة ما بعد علامة =
      if (justEvaluated) {
        if (isOperator && lastValidResult !== null) {
          // متابعة العملية على النتيجة السابقة
          let lastResultStr = lastValidResult.toString();
          currentExpression = lastResultStr + value;
          justEvaluated = false;
          setExpression(currentExpression);
          return;
        } else if (!isOperator) {
          // بدء تعبير جديد
          currentExpression = value;
          justEvaluated = false;
          setExpression(currentExpression);
          return;
        } else {
          justEvaluated = false;
        }
      }

      let expr = currentExpression;

      // استبدال الصفر الابتدائي
      if (expr === "0" && /[0-9]/.test(value) && !isOperator) {
        setExpression(value);
        return;
      }

      // منع تكرار الأصفار
      if (expr === "0" && value === "0") return;

      // السماح ببدء تعبير بعلامة السالب
      if (expr === "" && value === '-') {
        setExpression('-');
        return;
      }
      if (expr === "" && isOperator && value !== '-') return;

      // منع تكرار العمليات
      const operatorsSet = ['+', '-', '*', '/', '%', '÷', '×', '−'];
      const lastChar = expr.slice(-1);
      if (operatorsSet.includes(lastChar) && isOperator) {
        let newExpr = expr.slice(0, -1) + value;
        setExpression(newExpr);
        return;
      }

      // إضافة عادية
      setExpression(expr + value);
    }

    // مسح الكل (AC)
    function clearAll() {
      currentExpression = "";
      lastValidResult = null;
      justEvaluated = false;
      setExpression("");
      previewSpan.textContent = "✨ تم المسح";
    }

    // مسح آخر إدخال (CE)
    function clearEntry() {
      if (justEvaluated) {
        clearAll();
        return;
      }
      if (currentExpression.length <= 1) {
        setExpression("");
      } else {
        setExpression(currentExpression.slice(0, -1));
      }
    }

    // تغيير الإشارة +/-
    function toggleNegate() {
      if (justEvaluated && lastValidResult !== null) {
        let negated = -lastValidResult;
        lastValidResult = negated;
        setExpression(negated.toString());
        justEvaluated = false;
        return;
      }

      let expr = currentExpression;
      if (!expr || expr === "0") {
        setExpression("-0");
        return;
      }

      // تحليل التعبير إلى أجزاء
      let tokens = [];
      let currentToken = "";
      for (let i = 0; i < expr.length; i++) {
        let ch = expr[i];
        if ('+-*/%÷×'.includes(ch)) {
          if (currentToken !== "") tokens.push(currentToken);
          tokens.push(ch);
          currentToken = "";
        } else {
          currentToken += ch;
        }
      }
      if (currentToken !== "") tokens.push(currentToken);
      if (tokens.length === 0) return;

      let lastToken = tokens[tokens.length - 1];
      if ('+-*/%÷×'.includes(lastToken)) return;

      let negatedValue;
      if (lastToken.startsWith('-')) {
        negatedValue = lastToken.substring(1);
        if (negatedValue === "") negatedValue = "0";
      } else {
        negatedValue = '-' + lastToken;
      }
      tokens[tokens.length - 1] = negatedValue;
      setExpression(tokens.join(''));
    }

    // تنفيذ العملية وإظهار النتيجة
    function computeEquals() {
      if (!currentExpression || currentExpression.trim() === "") {
        if (lastValidResult !== null) {
          setExpression(lastValidResult.toString());
          justEvaluated = true;
        }
        return;
      }
      const result = evaluateExpression(currentExpression);
      if (result === null || isNaN(result) || !isFinite(result)) {
        previewSpan.textContent = "❗ خطأ رياضي";
        return;
      }
      lastValidResult = result;
      let resultStr = Number.isInteger(result) ? result.toString() : result.toString();
      setExpression(resultStr);
      previewSpan.textContent = `✅ = ${resultStr}`;
      justEvaluated = true;
    }

    // ربط الأزرار
    function onButtonClick(event) {
      const btn = event.currentTarget;
      if (btn.hasAttribute('data-num')) {
        const numVal = btn.getAttribute('data-num');
        handleInput(numVal, false);
      }
      else if (btn.hasAttribute('data-op')) {
        let op = btn.getAttribute('data-op');
        handleInput(op, true);
      }
      else if (btn.getAttribute('data-action') === 'clearAll') {
        clearAll();
      }
      else if (btn.getAttribute('data-action') === 'clearEntry') {
        clearEntry();
      }
      else if (btn.getAttribute('data-action') === 'negate') {
        toggleNegate();
      }
      else if (btn.getAttribute('data-action') === 'equals') {
        computeEquals();
      }
    }

    // دعم لوحة المفاتيح (بونص كامل)
    function handleKeyboard(e) {
      const key = e.key;
      const controlKeys = ['Enter', 'Escape', 'Backspace', 'Delete', '+', '-', '*', '/', '%', '.', '0','1','2','3','4','5','6','7','8','9', '='];
      if (controlKeys.includes(key)) {
        e.preventDefault();
      }
      
      if (/^[0-9]$/.test(key)) {
        handleInput(key, false);
      } else if (key === '.') {
        handleInput('.', false);
      } else if (key === '+') {
        handleInput('+', true);
      } else if (key === '-') {
        handleInput('−', true);
      } else if (key === '*') {
        handleInput('×', true);
      } else if (key === '/') {
        handleInput('÷', true);
      } else if (key === '%') {
        handleInput('%', true);
      } else if (key === 'Enter' || key === '=') {
        computeEquals();
      } else if (key === 'Escape') {
        clearAll();
      } else if (key === 'Backspace') {
        clearEntry();
      } else if (key === 'Delete') {
        clearAll();
      }
    }

    // ربط جميع الأزرار
    const allButtons = document.querySelectorAll('.btn');
    allButtons.forEach(btn => {
      btn.addEventListener('click', onButtonClick);
    });
    window.addEventListener('keydown', handleKeyboard);

    // بداية نظيفة
    clearAll();
  })();
