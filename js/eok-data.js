/* ERUA Open Knowledge — data.
   Faculties as each university names them on its own website (Nov 2026).
   Degree programmes: University of Macerata, 2026/27 offer (UniMC brochure).
   img = the picture that explains the faculty (img/topic/<img>.jpg). */
var LESSON = 'lezione-template.html?file=esempio-2627/brain.en.json';
/* Example courses: real subject names, all built on the same example lesson
   (Paul Bloom, Introduction to Psychology, Open Yale Courses). */
function EX(name) { return { id: 'ex-' + name.toLowerCase().replace(/\W+/g, '-'), name: name, lang: '9 languages', example: true, lessons: [{ title: 'Foundations: This Is Your Brain', url: LESSON }] }; }
var DEMO_COURSE = EX('General Psychology');
var SUBJECT = { economics: 'Microeconomics', law: 'Constitutional Law', politics: 'Political Science', humanities: 'Moral Philosophy', education: 'General Pedagogy',
  arts: 'Aesthetics', languages: 'General Linguistics', media: 'Sociology of Communication', psychology: 'General Psychology', digital: 'Introduction to Programming',
  engineering: 'Mathematical Analysis', science: 'General Biology', health: 'Human Anatomy', sport: 'Exercise Physiology', social: 'General Sociology', history: 'Medieval History',
  geography: 'Human Geography', tourism: 'Tourism Marketing', architecture: 'Architectural Design', design: 'Basic Design', math: 'Linear Algebra',
  marine: 'Oceanography', veterinary: 'Veterinary Anatomy', music: 'Music Theory', cinema: 'Film History' };
/* a few faculties get the subject that is most their own */
var SUBJECT_OF = { 'Department of Economics and Law': 'Business Economics', 'Department of Law': 'Private Law', 'Department of Humanities': 'Italian Literature',
  'Department of Political Science, Communication and International Relations': 'Political Science', 'Faculty of Arts, Philosophy and Aesthetics': 'Aesthetics',
  'Faculty of Learning Sciences, Psychoanalysis and French as a Foreign Language': 'General Pedagogy', 'Faculty of Social and Economic Administration': 'Public Economics',
  'Faculty of Texts and Societies': 'Literary Theory', 'Faculty of Studies, Research and Engineering in Territories, Environments, Societies': 'Urban Planning',
  'Faculty of Geography and History': 'Human Geography', 'Faculty of Philology': 'Spanish Literature', 'Faculty of Translation and Interpreting': 'Translation Theory',
  'School of Industrial and Civil Engineering': 'Structural Mechanics', 'School of Telecommunication and Electronic Engineering': 'Electronic Circuits',
  'Faculty of Law and Communication': 'Media Law', 'Faculty of Psychology and Law': 'Legal Psychology', 'Faculty of Interdisciplinary Studies': 'Research Methods',
  'Public Security Academy': 'Criminology', 'Sudovian Academy': 'Educational Psychology', 'Faculty of Human and Social Studies': 'General Psychology',
  'Department of Anthropology': 'Cultural Anthropology', 'Department of Archeology': 'Classical Archaeology', 'Department of Business Administration': 'Principles of Management',
  'Department of English Studies': 'English Literature', 'Department of Romance and Germanic Studies': 'Romance Philology', 'Department of Theatre': 'Theatre History',
  'Department of Telecommunications': 'Signals and Systems', 'Department of Health Care and Social Work': 'Introduction to Social Work', 'Department of Natural Sciences': 'General Biology',
  'Department of Philosophy and Sociology': 'Moral Philosophy', 'Department of Mediterranean and Eastern Studies': 'Ancient History', 'Department of New Bulgarian Studies': 'Bulgarian Literature',
  'Department of Public Administration': 'Administrative Law', 'Department of National and International Security': 'International Security', 'Department of Mass Communications': 'Journalism',
  'Department of Fine Arts': 'Drawing', 'Department of Arts Studies and History of Culture': 'Art History', 'Department of History': 'Modern History',
  'School of Business': 'Microeconomics', 'School of Humanities': 'General Pedagogy', 'School of Social Sciences': 'General Sociology', 'School of the Environment': 'Ecology',
  'Faculty of Economics, Business and Tourism': 'Microeconomics', 'Faculty of Education': 'General Pedagogy', 'European New School of Digital Studies': 'Digital Media Studies' };
function P(c, n, l, extra) { var o = { c: c, n: n, l: l }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
var BA = "Bachelor's, 3 years", MA = "Master's, 2 years";

var UNIS = [
  { id: 'unimc', name: 'University of Macerata', city: 'Macerata', country: 'Italy', ratio: 3.871, unit: 'departments', units: [
    { n: 'Department of Economics and Law', img: 'economics', p: [
      P('L-18', 'Economics and Management', BA), P('L-33', 'Economics and Marketing for Sustainability', BA),
      P('L-41', 'Data Analysis for the Social Sciences', BA), P('LM-16', 'Finance and Markets', MA + ' · English track available'),
      P('LM-77', 'International Management and Marketing', MA)] },
    { n: 'Department of Law', img: 'law', p: [
      P('LMG/01', 'Law', 'Single-cycle master, 5 years'), P('L-14', 'Legal Services', BA),
      P('L-14', 'International, European and Comparative Legal Studies', BA), P('L-39', 'Social Work: Theories, Cultures and Techniques', BA),
      P('LM/SC-GIUR', 'Governance of Public Administration and Complex Organisations', MA), P('LM-87', 'Policies and Planning of Social Services', MA)] },
    { n: 'Department of Education, Cultural Heritage and Tourism', img: 'education', p: [
      P('LM-85bis', 'Primary Education', 'Single-cycle master, 5 years'),
      P('L-19', 'Education and Training Sciences', BA), P('L-22', 'Sport and Exercise Sciences for Inclusion', BA),
      P('L-1 · L-15', 'Cultural Heritage and Tourism', BA), P('LM-85', 'Pedagogical Sciences', MA),
      P('LM-89', 'Cultural Heritage Management', MA), P('LM-49', 'International Tourism and Destination Management', MA + ' · taught in English')] },
    { n: 'Department of Political Science, Communication and International Relations', img: 'politics', p: [
      P('L-20', 'Communication Sciences', BA), P('L-36', 'Political Science and International Relations', BA),
      P('LM-19', 'Communication and Digital Cultures', MA), P('LM-52', 'International Relations', MA + ' · taught in English, double degree'),
      P('LM-62', 'Policies for Sustainability and Digital Innovation', MA)] },
    { n: 'Department of Humanities', s: 'Languages, Linguistic Mediation, History, Letters and Philosophy', img: 'humanities', p: [
      P('L-5', 'Philosophy', BA), P('L-10', 'Literature', BA), P('L-11', 'Western and Eastern Foreign Languages and Cultures', BA),
      P('L-12', 'Language Mediation for International Business and Digital Media', BA), P('LM-2', 'Archaeology and Territorial Development', MA),
      P('LM-5', 'Born-digital and Digitised Archives', MA + ' · new in 2026/27'), P('LM-14 · LM-15', 'Literatures, Philologies, Languages', MA),
      P('LM-37', 'Languages, Cultures and Literary Translation', MA), P('LM-38', 'Modern Languages for International Communication and Cooperation', MA),
      P('LM-78', 'Philosophical Sciences', MA), P('LM-84', 'Histories, Spaces, Civilisations', MA)] }
  ], joint: { c: 'LM-87', n: 'Forced Migration', l: 'ERUA joint master, taught in English, from 2026/27' } },
  { id: 'up8', name: 'Université Paris 8 Vincennes-Saint-Denis', city: 'Saint-Denis', country: 'France', ratio: 2.069, unit: 'faculties', units: [
    { n: 'Faculty of Arts, Philosophy and Aesthetics', img: 'arts' },
    { n: 'Faculty of Culture and Communication', img: 'media' },
    { n: 'Faculty of Digital Sciences and Technologies', img: 'digital' },
    { n: 'Faculty of Foreign Languages and Cultures', img: 'languages' },
    { n: 'Faculty of Language Science', img: 'languages' },
    { n: 'Faculty of Law', img: 'law' },
    { n: 'Faculty of Learning Sciences, Psychoanalysis and French as a Foreign Language', img: 'education' },
    { n: 'Faculty of Psychology', img: 'psychology' },
    { n: 'Faculty of Social and Economic Administration', s: 'Economics and Management', img: 'economics' },
    { n: 'Faculty of Studies, Research and Engineering in Territories, Environments, Societies', img: 'geography' },
    { n: 'Faculty of Texts and Societies', img: 'humanities' } ] },
  { id: 'ulpgc', name: 'University of Las Palmas de Gran Canaria', city: 'Las Palmas', country: 'Spain', ratio: 0.825, unit: 'faculties and schools', units: [
    { n: 'Faculty of Economics, Business and Tourism', img: 'economics' },
    { n: 'Faculty of Education', img: 'education' },
    { n: 'Faculty of Geography and History', img: 'geography' },
    { n: 'Faculty of Health Sciences', img: 'health' },
    { n: 'Faculty of Law', img: 'law' },
    { n: 'Faculty of Marine Sciences', img: 'marine' },
    { n: 'Faculty of Philology', img: 'languages' },
    { n: 'Faculty of Physical Activity and Sport Sciences', img: 'sport' },
    { n: 'Faculty of Translation and Interpreting', img: 'languages' },
    { n: 'Faculty of Veterinary Medicine', img: 'veterinary' },
    { n: 'School of Architecture', img: 'architecture' },
    { n: 'School of Computer Engineering', img: 'digital' },
    { n: 'School of Industrial and Civil Engineering', img: 'engineering' },
    { n: 'School of Telecommunication and Electronic Engineering', img: 'engineering' },
    { n: 'School of Tourism of Lanzarote', img: 'tourism' } ] },
  { id: 'euv', name: 'European University Viadrina', city: 'Frankfurt (Oder)', country: 'Germany', ratio: 0.9625, unit: 'faculties and schools', units: [
    { n: 'Faculty of Business Administration and Economics', img: 'economics' },
    { n: 'Faculty of Law', img: 'law' },
    { n: 'Faculty of Social and Cultural Sciences', img: 'social' },
    { n: 'European New School of Digital Studies', img: 'digital' } ] },
  { id: 'swps', name: 'SWPS University', city: 'Warsaw', country: 'Poland', ratio: 2.807, unit: 'faculties', units: [
    { n: 'Faculty of Design', s: 'Warsaw', img: 'design' },
    { n: 'Faculty of Humanities', s: 'Warsaw', img: 'humanities' },
    { n: 'Faculty of Law', s: 'Warsaw', img: 'law' },
    { n: 'Faculty of Psychology', s: 'Warsaw', img: 'psychology' },
    { n: 'Faculty of Social Sciences', s: 'Warsaw', img: 'social' },
    { n: 'Faculty of Law and Communication', s: 'Wrocław', img: 'media' },
    { n: 'Faculty of Psychology', s: 'Wrocław', img: 'psychology' },
    { n: 'Faculty of Psychology and Law', s: 'Poznań', img: 'psychology' },
    { n: 'Faculty of Psychology', s: 'Katowice', img: 'psychology' },
    { n: 'Faculty of Interdisciplinary Studies', s: 'Kraków', img: 'social' },
    { n: 'Faculty of Psychology', s: 'Kraków', img: 'psychology' },
    { n: 'Faculty of Psychology', s: 'Sopot', img: 'psychology' } ] },
  { id: 'mru', name: 'Mykolas Romeris University', city: 'Vilnius', country: 'Lithuania', ratio: 3.038, unit: 'faculties, schools and academies', units: [
    { n: 'Law School', img: 'law' },
    { n: 'Faculty of Human and Social Studies', img: 'social' },
    { n: 'Faculty of Public Governance and Business', img: 'politics' },
    { n: 'Public Security Academy', img: 'politics' },
    { n: 'Sudovian Academy', img: 'humanities' } ] },
  { id: 'nbu', name: 'New Bulgarian University', city: 'Sofia', country: 'Bulgaria', ratio: 1, unit: 'departments', units: [
    ['Anthropology', 'social'], ['Archeology', 'history'], ['Architecture', 'architecture'], ['Arts Studies and History of Culture', 'arts'],
    ['Business Administration', 'economics'], ['Cinema, Advertising and Show Business', 'cinema'], ['Cognitive Science and Psychology', 'psychology'],
    ['Design', 'design'], ['Economics', 'economics'], ['English Studies', 'languages'], ['Fine Arts', 'arts'], ['Health Care and Social Work', 'health'],
    ['History', 'history'], ['Informatics', 'digital'], ['Law', 'law'], ['Mass Communications', 'media'], ['Mediterranean and Eastern Studies', 'history'],
    ['Music', 'music'], ['National and International Security', 'politics'], ['Natural Sciences', 'science'], ['New Bulgarian Studies', 'humanities'],
    ['Philosophy and Sociology', 'humanities'], ['Political Science', 'politics'], ['Public Administration', 'politics'],
    ['Romance and Germanic Studies', 'languages'], ['Telecommunications', 'engineering'], ['Theatre', 'music']
  ].map(function (x) { return { n: 'Department of ' + x[0], img: x[1] }; }) },
  { id: 'uaegean', name: 'University of the Aegean', city: 'Mytilene', country: 'Greece', ratio: 1.0063, unit: 'schools', units: [
    { n: 'School of Business', img: 'economics', d: ['Business Administration', 'Shipping, Trade and Transport', 'Tourism Economics and Management'] },
    { n: 'School of Engineering', img: 'engineering', d: ['Information and Communication Systems Engineering', 'Financial and Management Engineering', 'Product and Systems Design Engineering'] },
    { n: 'School of Humanities', img: 'education', d: ['Primary Education', 'Preschool Education Sciences and Educational Design', 'Mediterranean Studies'] },
    { n: 'School of Sciences', img: 'math', d: ['Mathematics', 'Statistics and Actuarial-Financial Mathematics'] },
    { n: 'School of Social Sciences', img: 'social', d: ['Social Anthropology and History', 'Sociology', 'Cultural Technology and Communication', 'Geography'] },
    { n: 'School of the Environment', img: 'marine', d: ['Environment', 'Marine Sciences', 'Food Science and Nutrition'] } ] }
];

/* photo credits: filled from Wikimedia Commons (see the page footer) */
var CREDITS = [{"what": "Macerata", "url": "https://commons.wikimedia.org/wiki/File:Rettorato_unimc.jpg", "by": "Matteo Musto", "lic": "CC BY-SA 4.0"}, {"what": "Saint-Denis", "url": "https://commons.wikimedia.org/wiki/File:Paris8.JPG", "by": "KoS", "lic": "Public domain"}, {"what": "Las Palmas", "url": "https://commons.wikimedia.org/wiki/File:Campus_tafira_universidad_las_palmas_gran_canaria.jpg", "by": "qdos", "lic": "CC BY-SA 2.0"}, {"what": "Frankfurt (Oder)", "url": "https://commons.wikimedia.org/wiki/File:Universitas_Viadrina_Frankfurt_%28Oder%29.JPG", "by": "RudolfSimon", "lic": "CC BY 3.0"}, {"what": "Warsaw", "url": "https://commons.wikimedia.org/wiki/File:Uniwersytet_SWPS_w_Warszawie.jpg", "by": "Uniwersal2022", "lic": "CC BY-SA 4.0"}, {"what": "Vilnius", "url": "https://commons.wikimedia.org/wiki/File:MRU_campus_in_autumn.jpg", "by": "RainaKate", "lic": "CC BY-SA 4.0"}, {"what": "Sofia", "url": "https://commons.wikimedia.org/wiki/File:NBU_main_entrance_par_Kossyo_Hadzhigenchev-2021.jpg", "by": "Косьо Хаджигенчев", "lic": "CC BY-SA 4.0"}, {"what": "Mytilene (University of the Aegean, Chios campus)", "url": "https://commons.wikimedia.org/wiki/File:Chios_-_University_of_the_Aegean.jpg", "by": "Arthur Pennant", "lic": "CC BY-SA 2.0"}, {"what": "Law", "url": "https://commons.wikimedia.org/wiki/File:Legal_Gavel_%26_Open_Law_Book_%2827905720280%29.jpg", "by": "howtostartablogonline.net", "lic": "CC BY 2.0"}, {"what": "Economics", "url": "https://commons.wikimedia.org/wiki/File:NYSE_Advanced_Trading_Floor.jpg", "by": "Asy arch", "lic": "CC BY-SA 3.0"}, {"what": "Politics", "url": "https://commons.wikimedia.org/wiki/File:European_Parliament_Strasbourg_Hemicycle_-_Diliff.jpg", "by": "Diliff", "lic": "CC BY-SA 3.0"}, {"what": "Humanities", "url": "https://commons.wikimedia.org/wiki/File:Chethams_Library_Reading_Room.jpg", "by": "Michael D Beckwith", "lic": "CC BY 3.0"}, {"what": "History", "url": "https://commons.wikimedia.org/wiki/File:Archaeological_excavation.jpg", "by": "blogspot", "lic": "CC BY-SA 4.0"}, {"what": "Languages", "url": "https://commons.wikimedia.org/wiki/File:Dictionaries_in_different_languages.JPG", "by": "Obaid Raza", "lic": "CC BY-SA 4.0"}, {"what": "Arts", "url": "https://commons.wikimedia.org/wiki/File:Street_artist_painting_in_a_painting_easel%2C_Dresden_-_1384.jpg", "by": "Jorge Royan", "lic": "CC BY-SA 3.0"}, {"what": "Media", "url": "https://commons.wikimedia.org/wiki/File:WTUL_Microphone.jpg", "by": "Tulane Public Relations", "lic": "CC BY 2.0"}, {"what": "Psychology", "url": "https://commons.wikimedia.org/wiki/File:Counselling_session.jpg", "by": "tiyowprasetyo", "lic": "CC0"}, {"what": "Digital", "url": "https://commons.wikimedia.org/wiki/File:Laptop_coding_programs_%28Unsplash%29.jpg", "by": "Tirza van Dijk tirzavandijk", "lic": "CC0"}, {"what": "Engineering", "url": "https://commons.wikimedia.org/wiki/File:Celluar_Antenna_with_tower_for_5G.jpg", "by": "Steve Kazella", "lic": "CC BY-SA 4.0"}, {"what": "Architecture", "url": "https://commons.wikimedia.org/wiki/File:Architectural_model_printed_with_an_Ultimaker_3D_printer.jpg", "by": "Svitlana Lozova", "lic": "CC BY-SA 4.0"}, {"what": "Design", "url": "https://commons.wikimedia.org/wiki/File:Industrial_Design_TU_Delft.jpg", "by": "Henriette", "lic": "CC BY 2.0"}, {"what": "Health", "url": "https://commons.wikimedia.org/wiki/File:Doctors_stethoscope_2.jpg", "by": "Stethoscopes", "lic": "CC BY-SA 3.0"}, {"what": "Veterinary", "url": "https://commons.wikimedia.org/wiki/File:Vet_examines_dog.jpg", "by": "U.S. Air Force photo by SrA Veronica Pierce", "lic": "Public domain"}, {"what": "Marine", "url": "https://commons.wikimedia.org/wiki/File:JAMSTEC_Deep_Sea_Research_Ship_Kairei.jpg", "by": "nattou", "lic": "Public domain"}, {"what": "Sport", "url": "https://commons.wikimedia.org/wiki/File:Track_and_field_stadium-2.jpg", "by": "Jesfr (derivative work)", "lic": "CC BY 1.0"}, {"what": "Tourism", "url": "https://commons.wikimedia.org/wiki/File:Paris_tourists.jpg", "by": "zoetnet", "lic": "CC BY 2.0"}, {"what": "Music", "url": "https://commons.wikimedia.org/wiki/File:WD_concert_hall_stage.jpg", "by": "Flickr.com user \"Ilpo's Sojourn\"", "lic": "CC BY 2.0"}, {"what": "Cinema", "url": "https://commons.wikimedia.org/wiki/File:Museo_Cinema_Torino_-_35mm_film_camera.jpg", "by": "SunOfErat", "lic": "CC BY-SA 4.0"}, {"what": "Math", "url": "https://commons.wikimedia.org/wiki/File:Pure-mathematics-formul%C3%A6-blackboard.jpg", "by": "Wallpoper", "lic": "Public domain"}, {"what": "Science", "url": "https://commons.wikimedia.org/wiki/File:Researcher_looking_through_microscope.jpg", "by": "Rhoda Baer (Photographer)", "lic": "Public domain"}, {"what": "Geography", "url": "https://commons.wikimedia.org/wiki/File:1650_Jansson_Map_of_the_Ancient_World_-_Geographicus_-_OrbisTerrarum-jansson-1650.jpg", "by": "Jan Janssonius", "lic": "Public domain"}, {"what": "Social", "url": "https://commons.wikimedia.org/wiki/File:People_walking_across_urban_street_%28Unsplash%29.jpg", "by": "Changyu Hu charliehu", "lic": "CC0"}, {"what": "Macerata, Sferisterio", "url": "https://commons.wikimedia.org/wiki/File:Sferisterio_Macerata.jpg", "by": "Utente:Inviaggio", "lic": "Public domain"}, {"what": "Saint-Denis, Campus Condorcet", "url": "https://commons.wikimedia.org/wiki/File:B%C3%A2timent_Recherche_Nord%2C_Campus_Condorcet_2024.jpg", "by": "RT59RC", "lic": "CC BY-SA 4.0"}, {"what": "Las Palmas, university college", "url": "https://commons.wikimedia.org/wiki/File:ULPGC_Colegio_Universitario_de_Las_Palmas-CULP-Gran_Canaria.jpg", "by": "Pepelopex", "lic": "CC BY-SA 3.0"}, {"what": "Frankfurt (Oder), main building", "url": "https://commons.wikimedia.org/wiki/File:2004-viadrina_-main_building_Sicherlich.JPG", "by": "Ralf Lotys (Sicherlich)", "lic": "CC BY 2.5"}, {"what": "Warsaw, SWPS library", "url": "https://commons.wikimedia.org/wiki/File:SWPS_University_Library_in_Warsaw.jpg", "by": "Andrew J.Kurbiko", "lic": "CC BY-SA 4.0"}, {"what": "Vilnius, old town", "url": "https://commons.wikimedia.org/wiki/File:Vilnius_old_town_by_Augustas_Didzgalvis.jpg", "by": "BigHead", "lic": "CC BY-SA 4.0"}, {"what": "Sofia, Studentski grad", "url": "https://commons.wikimedia.org/wiki/File:Studentski_grad%2C_Sofia%2C_Bulgaria_-_panoramio.jpg", "by": "zonemars", "lic": "CC BY-SA 3.0"}, {"what": "Mytilene", "url": "https://commons.wikimedia.org/wiki/File:Mytilene.jpg", "by": "Gx25 at English Wikipedia", "lic": "CC BY-SA 3.0"}, {"what": "Library, Graz", "url": "https://commons.wikimedia.org/wiki/File:Graz_University-Library_reading-room.jpg", "by": "Dr. Marcus Gossler", "lic": "CC BY-SA 3.0"}, {"what": "Library, Peace Palace", "url": "https://commons.wikimedia.org/wiki/File:Peace-Palace-Library-old-reading-room.JPG", "by": "Hansmuller", "lic": "CC BY-SA 3.0"}, {"what": "Classroom", "url": "https://commons.wikimedia.org/wiki/File:Students_are_learning_in_the_classroom.jpg", "by": "Ferichandrap", "lic": "CC BY-SA 4.0"}, {"what": "Classroom (children)", "url": "https://commons.wikimedia.org/wiki/File:Children_in_a_classroom.jpg", "by": "Michael Anderson (Photographer)", "lic": "Public domain"}, {"what": "Engineering drawings", "url": "https://commons.wikimedia.org/wiki/File:Engineering_design_drawings.jpg", "by": "Dinesh Cyanam", "lic": "CC BY-SA 2.0"}, {"what": "Laptop with code", "url": "https://commons.wikimedia.org/wiki/File:Macro_laptop_coding_%28Unsplash%29.jpg", "by": "Marc Mueller seven11nash", "lic": "CC0"}, {"what": "Programmer at work", "url": "https://commons.wikimedia.org/wiki/File:Programmer_at_work_%28Unsplash%29.jpg", "by": "Crew crew", "lic": "CC0"}, {"what": "Law library, Yale", "url": "https://commons.wikimedia.org/wiki/File:Yale_Law_Library.JPG", "by": "Nick Allen", "lic": "CC BY-SA 3.0"}, {"what": "European Parliament, Strasbourg", "url": "https://commons.wikimedia.org/wiki/File:Hemicycle_of_Louise_Weiss_building_of_the_European_Parliament%2C_Strasbourg.jpg", "by": "jeffowenphotos", "lic": "CC BY 2.0"}, {"what": "Blackboard", "url": "https://commons.wikimedia.org/wiki/File:Mathematics_%28cryptography%29_on_a_blackboard.jpg", "by": "David Malone", "lic": "CC BY 4.0"}, {"what": "Las Palmas, Tafira campus", "url": "https://commons.wikimedia.org/wiki/File:Campus-universitario-tafira-las-palmas-gran-canaria-72899dc6b30fe9d4c54c49bff5abc30e.jpg", "by": "author on the linked page", "lic": ""}, {"what": "Education, Leiden University Library", "url": "https://commons.wikimedia.org/wiki/File:Leiden_University_Library,_Group_Study_Room.jpg", "by": "author on the linked page", "lic": ""}, {"what": "Example lesson: Paul Bloom, Introduction to Psychology, lecture 2", "url": "https://oyc.yale.edu/psychology/psyc-110/lecture-2", "by": "Open Yale Courses, Yale University", "lic": "CC BY-NC-SA 3.0"}];

/* every faculty gets one example course: on its first programme, or on a stand-in programme */
UNIS.forEach(function (u) {
  u.units.forEach(function (f) {
    var name = SUBJECT_OF[f.n] || SUBJECT[f.img] || 'General Psychology';
    if (f.p && f.p.length) { var host = f.p.filter(function (p) { return p.c === 'LM-85bis'; })[0] || f.p[0]; host.courses = [EX(name)]; }
    else f.p = [{ c: 'Example', n: name, l: 'Example lesson', courses: [EX(name)] }];
  });
});

/* the first real course: General Pedagogy, Primary Education, University of Macerata */
(function () {
  var E = window.EOK || {}, key = 'pedagogia-generale', c = E.COURSES && E.COURSES[key]; if (!c) return;
  var dep = UNIS[0].units.filter(function (f) { return f.img === 'education'; })[0], pr = dep.p.filter(function (p) { return p.c === 'LM-85bis'; })[0];
  pr.courses = [{ id: key, key: key, name: c.name, lang: 'Italian', teacher: c.teacher, lessons: c.lessons.map(function (l, i) { return { title: l.title, url: E.lessonUrl(key, i + 1) }; }) }];
})();
