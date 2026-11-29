const user = JSON.parse(sessionStorage.getItem("currentUser") || "null");

if (!user) {
  window.location.replace("index.html");
} else {
  const isAdmin = user.role === "admin";
  const testList = document.querySelector("#test-list");
  const selectedTestBox = document.querySelector("#selected-test");
  const quizSection = document.querySelector("#quiz-section");
  const quizQuestions = document.querySelector("#quiz-questions");
  const quizResult = document.querySelector("#quiz-result");
  const classInput = document.querySelector("#student-class");

  classInput.addEventListener("input", () => classInput.setCustomValidity(""));

  document.querySelector("#welcome").textContent = `Witaj, ${user.username}`;
  document.querySelector("#sidebar-username").textContent = user.username;
  document.querySelector("#sidebar-role").textContent = isAdmin ? "Administrator" : "Uczeń";

  if (isAdmin) {
    document.querySelector("#admin-panel").hidden = false;
    document.querySelector("#admin-nav-link").hidden = false;
    document.querySelector("#results-panel").hidden = false;
    document.querySelector("#results-nav-link").hidden = false;
  }

  function getTests() {
    return JSON.parse(localStorage.getItem("tests") || "[]");
  }

  function getResults() {
    return JSON.parse(localStorage.getItem("testResults") || "[]");
  }

  function saveTests(tests) {
    localStorage.setItem("tests", JSON.stringify(tests));
  }

  function saveResults(results) {
    localStorage.setItem("testResults", JSON.stringify(results));
  }

  function showTest(test) {
    sessionStorage.setItem("selectedTestId", test.id);
    document.querySelector("#selected-test-title").textContent = test.title;
    document.querySelector("#selected-test-description").textContent = test.description || "";
    selectedTestBox.hidden = false;
    quizResult.textContent = "";
    quizQuestions.replaceChildren();

    if (!test.questions || test.questions.length === 0) {
      quizQuestions.innerHTML = "<p class=\"quiz-notice\">Ten test nie ma jeszcze pytań.</p>";
      quizSection.hidden = true;
      return;
    }

    test.questions.forEach((question, questionNumber) => {
      const fieldset = document.createElement("fieldset");
      fieldset.className = "quiz-question";

      const legend = document.createElement("legend");
      legend.textContent = `${questionNumber + 1}. ${question.prompt}`;
      fieldset.append(legend);

      question.answers.forEach((answer, answerNumber) => {
        const label = document.createElement("label");
        label.className = "quiz-answer";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `quiz-${test.id}-${questionNumber}`;
        radio.value = String(answerNumber);
        radio.required = true;

        const text = document.createElement("span");
        text.textContent = answer;
        label.append(radio, text);
        fieldset.append(label);
      });

      quizQuestions.append(fieldset);
    });

    quizSection.hidden = false;
  }

  function renderTests() {
    const tests = getTests();
    const selectedId = sessionStorage.getItem("selectedTestId");
    testList.replaceChildren();

    document.querySelector("#test-count").textContent =
      `${tests.length} ${tests.length === 1 ? "test" : "testów"}`;
    document.querySelector("#empty-state").hidden = tests.length > 0;

    tests.forEach((test) => {
      const card = document.createElement("article");
      card.className = "test-card";

      const title = document.createElement("h3");
      title.textContent = test.title;

      const description = document.createElement("p");
      description.textContent = test.description || "";

      const count = document.createElement("span");
      count.className = "test-question-count";
      const questionsCount = test.questions ? test.questions.length : 0;
      count.textContent = `${questionsCount} ${questionsCount === 1 ? "pytanie" : "pytań"}`;

      const chooseButton = document.createElement("button");
      chooseButton.type = "button";
      chooseButton.className = "select-test-button";
      chooseButton.textContent = selectedId === test.id ? "Otwórz test" : "Wybierz test";
      chooseButton.addEventListener("click", () => {
        showTest(test);
        renderTests();
      });

      card.append(title, description, count, chooseButton);

      if (isAdmin) {
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-test-button";
        deleteButton.textContent = "Usuń test";
        deleteButton.addEventListener("click", () => {
          if (!confirm(`Usunąć test „${test.title}”?`)) return;

          saveTests(getTests().filter((item) => item.id !== test.id));
          if (sessionStorage.getItem("selectedTestId") === test.id) {
            sessionStorage.removeItem("selectedTestId");
          }
          renderTests();
          renderResults();
        });
        card.append(deleteButton);
      }

      testList.append(card);
    });

    const selected = tests.find((test) => test.id === selectedId);
    if (selected) {
      showTest(selected);
    } else {
      selectedTestBox.hidden = true;
      quizSection.hidden = true;
    }
  }

  function renderMyResults() {
    const list = document.querySelector("#my-submissions");
    const results = getResults()
      .filter((result) => result.student === user.username)
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

    list.replaceChildren();
    document.querySelector("#empty-submissions").hidden = results.length > 0;

    results.forEach((result) => {
      const card = document.createElement("article");
      card.className = "submission-card";

      const heading = document.createElement("div");
      heading.className = "submission-heading";

      const title = document.createElement("h3");
      title.textContent = result.testTitle;

      const score = document.createElement("strong");
      score.className = "submission-score";
      score.textContent = `${result.score} / ${result.total}`;

      const className = document.createElement("p");
      className.className = "submission-class";
      className.textContent = `Klasa: ${result.className}`;

      const details = document.createElement("details");
      const summary = document.createElement("summary");
      summary.textContent = "Zobacz odpowiedzi";
      const answers = document.createElement("ol");

      (result.answers || []).forEach((answer) => {
        const item = document.createElement("li");
        item.textContent =
          `${answer.question}: ${answer.answer} — ${answer.correct ? "dobrze" : "źle"}`;
        answers.append(item);
      });

      heading.append(title, score);
      details.append(summary, answers);
      card.append(heading, className, details);
      list.append(card);
    });
  }

  function renderResults() {
    if (!isAdmin) return;

    const results = getResults()
      .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
    const classTable = document.querySelector("#class-results");
    const studentTable = document.querySelector("#student-results");
    const classes = {};

    classTable.replaceChildren();
    studentTable.replaceChildren();
    document.querySelector("#empty-results").hidden = results.length > 0;

    results.forEach((result) => {
      if (!classes[result.className]) {
        classes[result.className] = { attempts: 0, score: 0, total: 0 };
      }
      classes[result.className].attempts++;
      classes[result.className].score += result.score;
      classes[result.className].total += result.total;

      const row = document.createElement("tr");
      const answers = (result.answers || [])
        .map((answer, index) =>
          `${index + 1}. ${answer.answer} (${answer.correct ? "dobrze" : "źle"})`
        )
        .join("; ");

      [result.student, result.className, result.testTitle,
        `${result.score} / ${result.total}`, answers].forEach((value) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.append(cell);
      });
      studentTable.append(row);
    });

    Object.keys(classes)
      .sort((a, b) => a.localeCompare(b, "pl", { numeric: true }))
      .forEach((className) => {
        const data = classes[className];
        const row = document.createElement("tr");
        [className, data.attempts, `${data.score} / ${data.total}`].forEach((value) => {
          const cell = document.createElement("td");
          cell.textContent = value;
          row.append(cell);
        });
        classTable.append(row);
      });
  }

  if (isAdmin) {
    const questionEditors = document.querySelector("#question-editors");
    let questionNumber = 0;

    function addQuestion() {
      questionNumber++;
      const editorNumber = questionNumber;
      const editor = document.createElement("section");
      editor.className = "question-editor";

      const heading = document.createElement("div");
      heading.className = "question-editor-heading";

      const headingText = document.createElement("h4");
      headingText.textContent = `Pytanie ${questionEditors.children.length + 1}`;

      const removeQuestion = document.createElement("button");
      removeQuestion.type = "button";
      removeQuestion.className = "text-button";
      removeQuestion.textContent = "Usuń";
      removeQuestion.addEventListener("click", () => {
        if (questionEditors.children.length > 1) {
          editor.remove();
          [...questionEditors.children].forEach((item, index) => {
            item.querySelector("h4").textContent = `Pytanie ${index + 1}`;
          });
        }
      });

      heading.append(headingText, removeQuestion);

      const promptLabel = document.createElement("label");
      promptLabel.textContent = "Treść pytania";

      const prompt = document.createElement("textarea");
      prompt.className = "question-prompt";
      prompt.rows = 2;
      prompt.required = true;
      prompt.placeholder = "Wpisz pytanie";

      const answersTitle = document.createElement("div");
      answersTitle.className = "answers-heading";
      answersTitle.textContent = "Odpowiedzi";

      const answers = document.createElement("div");
      answers.className = "answer-editors";
      let options = ["", ""];
      let correctIndex = 0;

      function showAnswers() {
        answers.replaceChildren();
        options.forEach((value, index) => {
          const row = document.createElement("div");
          row.className = "answer-editor";

          const radio = document.createElement("input");
          radio.type = "radio";
          radio.name = `correct-${editorNumber}`;
          radio.value = String(index);
          radio.checked = correctIndex === index;
          radio.required = true;
          radio.addEventListener("change", () => correctIndex = index);

          const answer = document.createElement("input");
          answer.type = "text";
          answer.className = "answer-text";
          answer.value = value;
          answer.required = true;
          answer.placeholder = `Odpowiedź ${index + 1}`;
          answer.addEventListener("input", () => options[index] = answer.value);

          row.append(radio, answer);
          if (options.length > 2) {
            const removeAnswer = document.createElement("button");
            removeAnswer.type = "button";
            removeAnswer.className = "text-button";
            removeAnswer.textContent = "Usuń";
            removeAnswer.addEventListener("click", () => {
              options.splice(index, 1);
              if (correctIndex > index) correctIndex--;
              if (correctIndex === index && correctIndex >= options.length) {
                correctIndex = options.length - 1;
              }
              showAnswers();
              addAnswer.hidden = options.length >= 3;
            });
            row.append(removeAnswer);
          }
          answers.append(row);
        });
      }

      const addAnswer = document.createElement("button");
      addAnswer.type = "button";
      addAnswer.className = "text-button add-answer-button";
      addAnswer.textContent = "+ Dodaj odpowiedź";
      addAnswer.addEventListener("click", () => {
        if (options.length < 3) {
          options.push("");
          showAnswers();
        }
        addAnswer.hidden = options.length >= 3;
      });

      editor.append(heading, promptLabel, prompt, answersTitle, answers, addAnswer);
      questionEditors.append(editor);
      showAnswers();
    }

    document.querySelector("#add-question-button")
      .addEventListener("click", addQuestion);
    addQuestion();

    document.querySelector("#create-test-form")
      .addEventListener("submit", (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const questions = [...questionEditors.querySelectorAll(".question-editor")]
          .map((editor) => ({
            prompt: editor.querySelector(".question-prompt").value.trim(),
            answers: [...editor.querySelectorAll(".answer-text")]
              .map((input) => input.value.trim()),
            correctAnswer: Number(editor.querySelector('input[type="radio"]:checked').value)
          }));

        const test = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          title: document.querySelector("#test-title").value.trim(),
          description: document.querySelector("#test-description").value.trim(),
          questions
        };

        const tests = getTests();
        tests.unshift(test);
        saveTests(tests);

        form.reset();
        questionEditors.replaceChildren();
        addQuestion();
        document.querySelector("#admin-message").textContent =
          "Test został dodany.";
        renderTests();
        renderResults();
      });
  }

  document.querySelector("#quiz-form").addEventListener("submit", (event) => {
    event.preventDefault();

    const testId = sessionStorage.getItem("selectedTestId");
    const test = getTests().find((item) => item.id === testId);
    if (!test || !test.questions || test.questions.length === 0) return;

    const className = classInput.value.trim().toUpperCase();
    if (!className) {
      classInput.setCustomValidity("Wpisz swoją klasę.");
      classInput.reportValidity();
      return;
    }

    const answers = test.questions.map((question, index) => {
      const checked = document.querySelector(
        `input[name="quiz-${test.id}-${index}"]:checked`
      );
      const answerIndex = Number(checked.value);

      return {
        question: question.prompt,
        answer: question.answers[answerIndex],
        correct: answerIndex === question.correctAnswer
      };
    });

    const score = answers.filter((answer) => answer.correct).length;
    const percentage = Math.round((score / test.questions.length) * 100);
    const results = getResults();

    results.push({
      student: user.username,
      className,
      testId: test.id,
      testTitle: test.title,
      answers,
      score,
      total: test.questions.length,
      submittedAt: new Date().toISOString()
    });

    saveResults(results);
    quizResult.textContent =
      `Wynik: ${score} / ${test.questions.length} (${percentage}%)`;
    renderMyResults();
    renderResults();
  });

  renderTests();
  renderMyResults();
  renderResults();
}

document.querySelector("#logout").addEventListener("click", () => {
  sessionStorage.removeItem("currentUser");
  sessionStorage.removeItem("selectedTestId");
  window.location.replace("index.html");
});
