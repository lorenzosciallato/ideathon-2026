/* ERUA Open Knowledge — real courses, beside the example lesson.
   A course lives in its own folder: for each lesson the study material (lezione-N),
   the transcript by chapters (lezione-N-trascrizione) and the time of each word (lezione-N-parole), all encrypted: see eok-gate.js.
   The recordings are NOT here: they stay on the university's Panopto, which decides who may watch them. */
(function () {
  var E = window.EOK = window.EOK || {};
  E.COURSES = {
    'pedagogia-generale': { name: 'General Pedagogy', teacher: 'Tommaso Farina', lang: 'it', server: 'unimc.cloud.panopto.eu',
      lessons: [
        {"title": "L'epistemologia e i confini della pedagogia", "min": 141, "words": ["PEDAGOGIA", "EVENTO", "METODO", "RELAZIONE", "ASIMMETRIA", "GIOCO", "AUTONOMIA", "FIDUCIA", "PRATICA", "COERENZA"]},
        {"title": "La pedagogia come scienza educativa", "min": 48, "words": ["RIDUZIONISMO", "HERBART", "GENTILE", "MANNHEIM", "PIAGET", "DEWEY", "REGIA", "TECNICA", "ETICA", "RETE"]},
        {"title": "La pedagogia come scienza umana autonoma", "min": 115, "words": ["POPPER", "GALILEO", "VIENNA", "ISOMORFISMO", "METODO", "SCIENZA", "FILOSOFIA", "EINSTEIN", "CREATIVO", "RIGORE"]},
        {"title": "Il gioco come diritto educativo inclusivo", "min": 98, "words": ["GIOCO", "FREUD", "KLEIN", "WINNICOTT", "PIAGET", "VYGOTSKIJ", "GARDNER", "SIMBOLO", "INCLUSIONE", "DIRITTO"]},
        {"title": "La tecnica artistica e la creatività educativa", "min": 98, "words": ["TECNICA", "MOZART", "DIAGNOSI", "PROGNOSI", "FINI", "ALBERO", "AUDIT", "PRESTAZIONE", "SINTESI", "ARTE"]},
        {"title": "La performatività tra corpo, parola e controllo", "min": 106, "words": ["CORPO", "WULF", "ARENDT", "AUSTIN", "FOUCAULT", "LYOTARD", "PERCEZIONE", "BIOPOLITICA", "CONTROLLO", "PAROLA"]},
        {"title": "Performatività: definizione e prospettive teoriche", "min": 112, "words": ["TURNER", "GOFFMAN", "BAUMAN", "RIESMAN", "SCHECHNER", "DRAMMA", "RITO", "TEATRO", "VETRINA", "ADOLESCENZA"]},
        {"title": "Pedagogia e sistemi educativi contemporanei", "min": 115, "words": ["ROSSINI", "GAZZA", "OPERA", "EMOZIONI", "BANDURA", "LANEVE", "TERRITORIO", "PATRIMONIO", "LABORATORIO", "CITTADINANZA"]},
        {"title": "L'aula estesa e il patrimonio culturale territoriale", "min": 86, "words": ["AULA", "CITTA", "PATTO", "ERRANZA", "GENNARI", "ALTERITA", "SIMBOLO", "CREATIVITA", "SCUOLA", "FAMIGLIA"]},
        {"title": "Alleanze educative tra famiglia, scuola e territorio", "min": 113, "words": ["FIDUCIA", "BOWLBY", "ERIKSON", "ATTACCAMENTO", "BASE", "INFANZIA", "FAMIGLIA", "STADI", "MADRE", "ALLEANZA"]},
        {"title": "Lo sviluppo grafico nel bambino", "min": 110, "words": ["DISEGNO", "SCARABOCCHIO", "OMINO", "GIRINO", "COLORE", "FAMIGLIA", "MATITA", "OMBRA", "MACHOVER", "TRATTO"]},
        {"title": "La fiducia come meccanismo virtuoso dello sviluppo", "min": 100, "words": ["FIDUCIA", "MARCIA", "MORATORIA", "IDENTITA", "GESTALT", "SCELTA", "INCERTEZZA", "PADRONANZA", "ADOLESCENZA", "CRISI"]},
        {"title": "Educazione alla scelta nel corso della vita", "min": 144, "words": ["SCELTA", "LIBERTA", "CIVISMO", "MORIN", "DEWEY", "JONAS", "GORDON", "DEMOCRAZIA", "FAMIGLIA", "CRISI"]},
        {"title": "La libertà di scelta nella relazione educativa", "min": 118, "words": ["LIBERTA", "AMORE", "FREIRE", "GORDON", "LEADERSHIP", "TERRITORIO", "SCUOLA", "DEMOCRAZIA", "COMUNITA", "RISPETTO"]} ] }
  };
  var m = location.search.match(/[?&]file=([a-z0-9\-]+)(?:\/|%2F)lezione-(\d+)(?:\.[a-z]{2})?\.json/i), c = m && E.COURSES[m[1]];
  if (c && c.lessons[m[2] - 1]) E.course = { key: m[1], n: +m[2], c: c, lesson: c.lessons[m[2] - 1], next: c.lessons[+m[2]] || null };
  E.lessonUrl = function (key, n) { return 'lezione-template.html?file=' + key + '/lezione-' + n + '.json'; };
  /* the names of the lessons in the reader's language */
  E.courseTitles = function (key) {
    var c = E.COURSES[key]; if (!c || !window.EOK_TR || !E.lang || E.lang === c.lang) return Promise.resolve(null);
    return c._t = c._t || window.EOK_TR.data({ t: c.lessons.map(function (l) { return l.title; }) }, E.lang, key + '-titles').then(function (d) { return d.t; }, function () { return null; });
  };
  /* the few sentences only real courses need */
  var K = ['Italian', 'Audio recording', 'Next lesson', 'Recording on the university\'s Panopto. Automatic transcript.', 'Sign in to Panopto with your university account to watch the lecture.', 'Press play in the player to start.',
    'Translated automatically by Google.', 'Translating…', 'Original (Italian)', 'In this demo you hear the original Italian.', 'Password', 'Enter', 'Wrong password. Try again.', 'The connection failed. Try again.'];
  var T = {
    it: ['Italiano', 'Registrazione audio', 'Lezione successiva', 'Registrazione sul Panopto di ateneo. Trascrizione automatica.', 'Accedi a Panopto con l\'account di ateneo per vedere la lezione.', 'Premi play nel lettore per iniziare.', 'Traduzione automatica di Google.', 'Traduzione in corso…', 'Originale (italiano)', 'In questa demo senti l\'italiano originale.', 'Password', 'Entra', 'Password sbagliata. Riprova.', 'Connessione non riuscita. Riprova.'],
    fr: ['Italien', 'Enregistrement audio', 'Leçon suivante', 'Enregistrement sur le Panopto de l\'université. Transcription automatique.', 'Connectez-vous à Panopto avec votre compte universitaire pour voir le cours.', 'Appuyez sur lecture dans le lecteur pour commencer.', 'Traduction automatique de Google.', 'Traduction en cours…', 'Original (italien)', 'Dans cette démo, vous entendez l\'italien original.', 'Mot de passe', 'Entrer', 'Mot de passe incorrect. Réessayez.', 'Échec de la connexion. Réessayez.'],
    es: ['Italiano', 'Grabación de audio', 'Lección siguiente', 'Grabación en el Panopto de la universidad. Transcripción automática.', 'Entra en Panopto con tu cuenta universitaria para ver la clase.', 'Pulsa reproducir en el reproductor para empezar.', 'Traducción automática de Google.', 'Traduciendo…', 'Original (italiano)', 'En esta demo escuchas el italiano original.', 'Contraseña', 'Entrar', 'Contraseña incorrecta. Inténtalo de nuevo.', 'Error de conexión. Inténtalo de nuevo.'],
    de: ['Italienisch', 'Audioaufnahme', 'Nächste Lektion', 'Aufnahme auf dem Panopto der Universität. Automatisches Transkript.', 'Melde dich mit deinem Universitätskonto bei Panopto an, um die Vorlesung zu sehen.', 'Drücke im Player auf Play, um zu starten.', 'Automatische Übersetzung von Google.', 'Wird übersetzt…', 'Original (Italienisch)', 'In dieser Demo hörst du das italienische Original.', 'Passwort', 'Öffnen', 'Falsches Passwort. Versuche es erneut.', 'Verbindung fehlgeschlagen. Versuche es erneut.'],
    pl: ['Włoski', 'Nagranie audio', 'Następna lekcja', 'Nagranie w systemie Panopto uczelni. Transkrypcja automatyczna.', 'Zaloguj się do Panopto kontem uczelnianym, aby obejrzeć wykład.', 'Naciśnij odtwarzanie w odtwarzaczu, aby zacząć.', 'Tłumaczenie automatyczne Google.', 'Tłumaczenie…', 'Oryginał (włoski)', 'W tym demo słyszysz włoski oryginał.', 'Hasło', 'Wejdź', 'Błędne hasło. Spróbuj ponownie.', 'Błąd połączenia. Spróbuj ponownie.'],
    lt: ['Italų kalba', 'Garso įrašas', 'Kita pamoka', 'Įrašas universiteto „Panopto“ sistemoje. Automatinė transkripcija.', 'Prisijunk prie „Panopto“ universiteto paskyra, kad galėtum žiūrėti paskaitą.', 'Paspausk grotuvo leidimo mygtuką, kad pradėtum.', 'Automatinis „Google“ vertimas.', 'Verčiama…', 'Originalas (italų k.)', 'Šioje demonstracijoje girdi originalą italų kalba.', 'Slaptažodis', 'Įeiti', 'Neteisingas slaptažodis. Bandyk dar kartą.', 'Nepavyko prisijungti. Bandyk dar kartą.'],
    bg: ['Италиански', 'Аудиозапис', 'Следващ урок', 'Запис в Panopto на университета. Автоматичен препис.', 'Влез в Panopto с университетския си профил, за да гледаш лекцията.', 'Натисни възпроизвеждане в плейъра, за да започнеш.', 'Автоматичен превод от Google.', 'Превежда се…', 'Оригинал (италиански)', 'В тази демонстрация чуваш оригинала на италиански.', 'Парола', 'Вход', 'Грешна парола. Опитай отново.', 'Няма връзка. Опитай отново.'],
    el: ['Ιταλικά', 'Ηχογράφηση', 'Επόμενο μάθημα', 'Εγγραφή στο Panopto του πανεπιστημίου. Αυτόματη απομαγνητοφώνηση.', 'Συνδέσου στο Panopto με τον πανεπιστημιακό σου λογαριασμό για να δεις τη διάλεξη.', 'Πάτησε αναπαραγωγή στο πρόγραμμα για να ξεκινήσεις.', 'Αυτόματη μετάφραση από την Google.', 'Μετάφραση…', 'Πρωτότυπο (ιταλικά)', 'Σε αυτή την επίδειξη ακούς το ιταλικό πρωτότυπο.', 'Κωδικός', 'Είσοδος', 'Λάθος κωδικός. Δοκίμασε ξανά.', 'Η σύνδεση απέτυχε. Δοκίμασε ξανά.']
  };
  window.EOK_DICT = window.EOK_DICT || {};
  Object.keys(T).forEach(function (l) { var d = window.EOK_DICT[l] = window.EOK_DICT[l] || {}; K.forEach(function (k, i) { d[k] = T[l][i]; }); var pr = d['Print / PDF'] || ((window.EOK_S || {})[l] || {})['Print / PDF']; if (pr) d['Print PDF'] = pr; });
})();
