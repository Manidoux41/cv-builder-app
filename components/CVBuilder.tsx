"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Save, Printer, Eye, UserRound, Palette, LayoutTemplate, Download, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";
import { defaultResume, type ResumeData, type Entry } from "@/lib/default-resume";

type Section = "profile" | "experience" | "education" | "projects" | "skills" | "style";
type CVLanguage = "fr" | "en" | "km";
type SaveStatus = "loading" | "ready" | "offline" | "saving" | "saved" | "draft" | "empty" | "notFound" | "loadError" | "saveError" | "idRequired";
type SavedResume = { id: string; title: string };
const uid = () => Math.random().toString(36).slice(2, 10);
const editorText = {
  fr: {
    status: { loading: "Chargement…", ready: "Prêt à modifier", offline: "Mode local — configurez la base pour sauvegarder", saving: "Enregistrement…", saved: "Enregistré ✓", draft: "Échec de la sauvegarde en base — brouillon conservé dans ce navigateur", empty: "Nouveau CV — pensez à enregistrer", notFound: "Aucun CV trouvé avec cet identifiant", loadError: "Impossible de charger le CV depuis la base de données", saveError: "Impossible d’enregistrer le CV", idRequired: "Sélectionnez un CV" },
    savedCv: "CV enregistrés", currentId: "Identifiant du CV actuel", noId: "Pas encore enregistré", loadId: "CV à charger", chooseCv: "Choisir un CV", noCvs: "Aucun CV enregistré", listError: "Impossible de charger la liste des CV.", refreshList: "Actualiser la liste", load: "Charger", confirmLoad: "Charger un autre CV remplacera le contenu actuel non enregistré. Continuer ?", idHelp: "Choisissez un CV dans la liste pour le retrouver. Réinitialisez pour créer un nouveau CV.",
    appSubtitle: "CRÉATEUR DE CV PROFESSIONNEL", reset: "Réinitialiser", resetTitle: "Vider tous les champs et commencer un nouveau CV", save: "Enregistrer", downloadPdf: "Télécharger le PDF", print: "Imprimer",
    confirmReset: "Voulez-vous vraiment vider tous les champs du CV ? Cette action ne peut pas être annulée. Pensez à enregistrer ou télécharger votre CV actuel avant de continuer.",
    previewNotFound: "Impossible de trouver l’aperçu du CV.", pdfError: "Le téléchargement du PDF a échoué. Essaie avec le bouton Imprimer.", defaultResume: "Mon CV", filenamePrefix: "CV",
    eyebrow: "ESPACE DE CRÉATION", title: "Votre CV, à votre image.", description: "Modifiez chaque détail et suivez le résultat en direct.",
    navProfile: "Identité & profil", navExperience: "Expériences", navEducation: "Diplômes & formation", navProjects: "Projets", navSkills: "Compétences & langues", navStyle: "Design & disposition",
    personalTitle: "Informations personnelles", personalDescription: "Les informations qui apparaissent en haut du CV.", photo: "Photo de profil", photoAlt: "Portrait du CV", photoRecommendation: "Portrait carré recommandé · 3 Mo max.", choosePhoto: "Choisir une photo", removePhoto: "Retirer la photo",
    fullName: "Nom complet", headline: "Titre professionnel", email: "E-mail", phone: "Téléphone", location: "Ville / pays", linkedin: "LinkedIn", portfolio: "GitHub / portfolio", summary: "Profil professionnel", summaryHint: "Astuce : visez 3 à 5 lignes pour tenir sur une page A4.", availability: "Disponibilité",
    experienceTitle: "Expériences professionnelles", experienceDescription: "Ajoutez vos postes, dates, employeurs et missions.", educationTitle: "Diplômes & formations", educationDescription: "Formations, diplômes, certifications et années.", projectsTitle: "Projets & réalisations", projectsDescription: "Mettez en valeur vos réalisations concrètes.",
    skillsTitle: "Compétences & langues", skillsDescription: "Une compétence ou une langue par ligne.", skillsLabel: "Compétences techniques et transversales", linesHint: "Chaque ligne devient un élément de la liste.", languages: "Langues", add: "Ajouter", language: "Langue", level: "Niveau", deleteLanguage: "Supprimer cette langue", strengths: "Qualités professionnelles",
    styleTitle: "Style du document", styleDescription: "Personnalisez les couleurs, la police et la disposition.", languageHint: "Choisissez Français, English ou ខ្មែរ avec les boutons au-dessus de l’aperçu.", mainColor: "Couleur principale", colorCode: "Code couleur", layout: "Disposition du CV", sidebar: "Colonne latérale", sidebarDescription: "Style moderne, compact", classic: "Classique", classicDescription: "Une colonne, sobre", font: "Police d’écriture", showPhoto: "Afficher la photo", showPhotoDescription: "Inclure le portrait dans l’en-tête du CV", paperFormat: "Format A4, une page", paperAdvice: "Le modèle est optimisé pour une feuille A4. Si le contenu devient trop long, réduisez le texte ou retirez des éléments avant impression.",
    preview: "Aperçu en direct", portraitA4: "· A4 portrait", languageSelector: "Langue du CV", togglePreview: "Afficher / masquer", showPreview: "Afficher l’aperçu", footerFormat: "· Format A4", exportPrint: "Exporter / imprimer",
    newItem: "Nouvel élément", organization: "Organisation", itemTitle: "Intitulé", company: "Entreprise / établissement", place: "Lieu", startDate: "Date de début", endDate: "Date de fin", current: "Présent", descriptionField: "Description / missions", deleteItem: "Supprimer cet élément", addExperience: "Ajouter une expérience", addEducation: "Ajouter un diplôme ou une formation", addProject: "Ajouter un projet",
  },
  en: {
    status: { loading: "Loading…", ready: "Ready to edit", offline: "Local mode — configure the database to save", saving: "Saving…", saved: "Saved ✓", draft: "Database save failed — draft saved in this browser", empty: "New CV — remember to save", notFound: "No CV found with this ID", loadError: "Could not load the CV from the database", saveError: "Could not save the CV", idRequired: "Select a CV" },
    savedCv: "Saved CVs", currentId: "Current CV ID", noId: "Not saved yet", loadId: "CV to load", chooseCv: "Choose a CV", noCvs: "No saved CVs", listError: "Could not load the CV list.", refreshList: "Refresh list", load: "Load", confirmLoad: "Loading another CV will replace the current unsaved content. Continue?", idHelp: "Choose a CV from the list to retrieve it. Start over to create a new CV.",
    appSubtitle: "PROFESSIONAL CV BUILDER", reset: "Start over", resetTitle: "Clear all fields and start a new CV", save: "Save", downloadPdf: "Download PDF", print: "Print",
    confirmReset: "Are you sure you want to clear all CV fields? This cannot be undone. Save or download your current CV before continuing.",
    previewNotFound: "Could not find the CV preview.", pdfError: "PDF download failed. Try using the Print button.", defaultResume: "My CV", filenamePrefix: "CV",
    eyebrow: "CV BUILDER", title: "Your CV, your way.", description: "Edit every detail and see the result live.",
    navProfile: "Personal details", navExperience: "Experience", navEducation: "Education", navProjects: "Projects", navSkills: "Skills & languages", navStyle: "Design & layout",
    personalTitle: "Personal information", personalDescription: "The information shown at the top of your CV.", photo: "Profile photo", photoAlt: "CV portrait", photoRecommendation: "Square portrait recommended · 3 MB max.", choosePhoto: "Choose a photo", removePhoto: "Remove photo",
    fullName: "Full name", headline: "Professional title", email: "Email", phone: "Phone", location: "City / country", linkedin: "LinkedIn", portfolio: "GitHub / portfolio", summary: "Professional profile", summaryHint: "Tip: aim for 3–5 lines to fit on one A4 page.", availability: "Availability",
    experienceTitle: "Work experience", experienceDescription: "Add your roles, dates, employers and responsibilities.", educationTitle: "Education & qualifications", educationDescription: "Add education, degrees, certifications and dates.", projectsTitle: "Projects & achievements", projectsDescription: "Showcase your concrete achievements.",
    skillsTitle: "Skills & languages", skillsDescription: "Add one skill or language per line.", skillsLabel: "Technical and transferable skills", linesHint: "Each line becomes a list item.", languages: "Languages", add: "Add", language: "Language", level: "Level", deleteLanguage: "Remove this language", strengths: "Professional strengths",
    styleTitle: "Document style", styleDescription: "Customize the colors, font and layout.", languageHint: "Choose Français, English or ខ្មែរ using the buttons above the preview.", mainColor: "Primary color", colorCode: "Color code", layout: "CV layout", sidebar: "Sidebar", sidebarDescription: "Modern, compact style", classic: "Classic", classicDescription: "Clean, single column", font: "Font", showPhoto: "Show photo", showPhotoDescription: "Include the portrait in the CV header", paperFormat: "A4, one page", paperAdvice: "The template is optimized for one A4 page. If the content is too long, shorten the text or remove items before printing.",
    preview: "Live preview", portraitA4: "· A4 portrait", languageSelector: "CV language", togglePreview: "Show / hide preview", showPreview: "Show preview", footerFormat: "· A4 format", exportPrint: "Export / print",
    newItem: "New item", organization: "Organization", itemTitle: "Title", company: "Company / institution", place: "Location", startDate: "Start date", endDate: "End date", current: "Present", descriptionField: "Description / responsibilities", deleteItem: "Delete this item", addExperience: "Add experience", addEducation: "Add a degree or education", addProject: "Add a project",
  },
  km: {
    status: { loading: "កំពុងផ្ទុក…", ready: "រួចរាល់សម្រាប់កែសម្រួល", offline: "របៀបក្នុងស្រុក — កំណត់មូលដ្ឋានទិន្នន័យដើម្បីរក្សាទុក", saving: "កំពុងរក្សាទុក…", saved: "បានរក្សាទុក ✓", draft: "រក្សាទុកក្នុងមូលដ្ឋានទិន្នន័យមិនបានទេ — សេចក្តីព្រាងរក្សាទុកក្នុងកម្មវិធីរុករកនេះ", empty: "ប្រវត្តិរូបថ្មី — សូមចងចាំរក្សាទុក", notFound: "រកមិនឃើញប្រវត្តិរូបតាមលេខសម្គាល់នេះទេ", loadError: "មិនអាចផ្ទុកប្រវត្តិរូបពីមូលដ្ឋានទិន្នន័យបានទេ", saveError: "មិនអាចរក្សាទុកប្រវត្តិរូបបានទេ", idRequired: "សូមជ្រើសរើសប្រវត្តិរូប" },
    savedCv: "ប្រវត្តិរូបដែលបានរក្សាទុក", currentId: "លេខសម្គាល់ប្រវត្តិរូបបច្ចុប្បន្ន", noId: "មិនទាន់បានរក្សាទុក", loadId: "ប្រវត្តិរូបដែលត្រូវផ្ទុក", chooseCv: "ជ្រើសរើសប្រវត្តិរូប", noCvs: "មិនមានប្រវត្តិរូបដែលបានរក្សាទុកទេ", listError: "មិនអាចផ្ទុកបញ្ជីប្រវត្តិរូបបានទេ។", refreshList: "ធ្វើបច្ចុប្បន្នភាពបញ្ជី", load: "ផ្ទុក", confirmLoad: "ការផ្ទុកប្រវត្តិរូបផ្សេងនឹងជំនួសព័ត៌មានបច្ចុប្បន្នដែលមិនទាន់រក្សាទុក។ បន្តឬ?", idHelp: "ជ្រើសរើសប្រវត្តិរូបពីបញ្ជីដើម្បីផ្ទុកវា។ ចាប់ផ្តើមថ្មីដើម្បីបង្កើតប្រវត្តិរូបថ្មី។",
    appSubtitle: "កម្មវិធីបង្កើតប្រវត្តិរូបវិជ្ជាជីវៈ", reset: "ចាប់ផ្តើមថ្មី", resetTitle: "លុបព័ត៌មានទាំងអស់ ហើយចាប់ផ្តើមប្រវត្តិរូបថ្មី", save: "រក្សាទុក", downloadPdf: "ទាញយក PDF", print: "បោះពុម្ព",
    confirmReset: "តើអ្នកពិតជាចង់លុបព័ត៌មានទាំងអស់ក្នុងប្រវត្តិរូបមែនទេ? មិនអាចត្រឡប់វិញបានទេ។ សូមរក្សាទុក ឬទាញយកប្រវត្តិរូបបច្ចុប្បន្នមុនពេលបន្ត។",
    previewNotFound: "រកមិនឃើញការមើលប្រវត្តិរូបជាមុនទេ។", pdfError: "ការទាញយក PDF មិនបានជោគជ័យទេ។ សូមសាកល្បងចុចប៊ូតុងបោះពុម្ព។", defaultResume: "ប្រវត្តិរូបរបស់ខ្ញុំ", filenamePrefix: "ប្រវត្តិរូប",
    eyebrow: "កន្លែងបង្កើតប្រវត្តិរូប", title: "ប្រវត្តិរូបរបស់អ្នក តាមរចនាប័ទ្មរបស់អ្នក។", description: "កែសម្រួលព័ត៌មាននីមួយៗ និងមើលលទ្ធផលភ្លាមៗ។",
    navProfile: "ព័ត៌មានផ្ទាល់ខ្លួន", navExperience: "បទពិសោធន៍ការងារ", navEducation: "ការអប់រំ", navProjects: "គម្រោង", navSkills: "ជំនាញ និងភាសា", navStyle: "រចនា និងប្លង់",
    personalTitle: "ព័ត៌មានផ្ទាល់ខ្លួន", personalDescription: "ព័ត៌មានដែលបង្ហាញនៅផ្នែកខាងលើនៃប្រវត្តិរូប។", photo: "រូបថតប្រវត្តិរូប", photoAlt: "រូបថតក្នុងប្រវត្តិរូប", photoRecommendation: "ណែនាំរូបថតរាងការ៉េ · អតិបរមា ៣ MB។", choosePhoto: "ជ្រើសរើសរូបថត", removePhoto: "លុបរូបថត",
    fullName: "ឈ្មោះពេញ", headline: "មុខតំណែងវិជ្ជាជីវៈ", email: "អ៊ីមែល", phone: "ទូរស័ព្ទ", location: "ទីក្រុង / ប្រទេស", linkedin: "LinkedIn", portfolio: "GitHub / ផលប័ត្រ", summary: "ប្រវត្តិរូបវិជ្ជាជីវៈ", summaryHint: "គន្លឹះ៖ សរសេរ ៣–៥ បន្ទាត់ ដើម្បីឱ្យសមក្នុងទំព័រ A4។", availability: "ភាពអាចធ្វើការ",
    experienceTitle: "បទពិសោធន៍ការងារ", experienceDescription: "បន្ថែមមុខតំណែង កាលបរិច្ឆេទ និយោជក និងភារកិច្ច។", educationTitle: "ការអប់រំ និងសញ្ញាបត្រ", educationDescription: "បន្ថែមការអប់រំ សញ្ញាបត្រ វិញ្ញាបនបត្រ និងកាលបរិច្ឆេទ។", projectsTitle: "គម្រោង និងសមិទ្ធផល", projectsDescription: "បង្ហាញសមិទ្ធផលជាក់ស្តែងរបស់អ្នក។",
    skillsTitle: "ជំនាញ និងភាសា", skillsDescription: "សរសេរជំនាញ ឬភាសាមួយក្នុងមួយបន្ទាត់។", skillsLabel: "ជំនាញបច្ចេកទេស និងជំនាញទូទៅ", linesHint: "បន្ទាត់នីមួយៗនឹងក្លាយជាធាតុមួយក្នុងបញ្ជី។", languages: "ភាសា", add: "បន្ថែម", language: "ភាសា", level: "កម្រិត", deleteLanguage: "លុបភាសានេះ", strengths: "ចំណុចខ្លាំងវិជ្ជាជីវៈ",
    styleTitle: "រចនាប័ទ្មឯកសារ", styleDescription: "កែសម្រួលពណ៌ ពុម្ពអក្សរ និងប្លង់។", languageHint: "ជ្រើសរើស Français, English ឬ ខ្មែរ ដោយប្រើប៊ូតុងខាងលើការមើលជាមុន។", mainColor: "ពណ៌ចម្បង", colorCode: "កូដពណ៌", layout: "ប្លង់ប្រវត្តិរូប", sidebar: "ជួរឈរចំហៀង", sidebarDescription: "រចនាប័ទ្មទំនើប និងខ្លី", classic: "បុរាណ", classicDescription: "ជួរឈរតែមួយ សាមញ្ញ", font: "ពុម្ពអក្សរ", showPhoto: "បង្ហាញរូបថត", showPhotoDescription: "ដាក់រូបថតនៅផ្នែកក្បាលប្រវត្តិរូប", paperFormat: "A4 មួយទំព័រ", paperAdvice: "គំរូនេះត្រូវបានរៀបចំសម្រាប់ទំព័រ A4 មួយ។ ប្រសិនបើអត្ថបទវែងពេក សូមកាត់បន្ថយអត្ថបទ ឬលុបធាតុខ្លះមុនពេលបោះពុម្ព។",
    preview: "ការមើលជាមុនផ្ទាល់", portraitA4: "· A4 បញ្ឈរ", languageSelector: "ភាសាប្រវត្តិរូប", togglePreview: "បង្ហាញ / លាក់ការមើលជាមុន", showPreview: "បង្ហាញការមើលជាមុន", footerFormat: "· ទម្រង់ A4", exportPrint: "នាំចេញ / បោះពុម្ព",
    newItem: "ធាតុថ្មី", organization: "ស្ថាប័ន", itemTitle: "ចំណងជើង", company: "ក្រុមហ៊ុន / ស្ថាប័នអប់រំ", place: "ទីតាំង", startDate: "ថ្ងៃចាប់ផ្តើម", endDate: "ថ្ងៃបញ្ចប់", current: "បច្ចុប្បន្ន", descriptionField: "ការពិពណ៌នា / ភារកិច្ច", deleteItem: "លុបធាតុនេះ", addExperience: "បន្ថែមបទពិសោធន៍ការងារ", addEducation: "បន្ថែមសញ្ញាបត្រ ឬការអប់រំ", addProject: "បន្ថែមគម្រោង",
  },
} as const;
const blankEntry = (): Entry => ({ id: uid(), title: "", organization: "", location: "", start: "", end: "", description: "" });

// Crée un CV vide en conservant uniquement les réglages de présentation par défaut.
const createEmptyResume = (): ResumeData => ({
  fullName: "",
  headline: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  website: "",
  summary: "",
  photo: "",
  theme: defaultResume.theme,
  layout: defaultResume.layout,
  font: defaultResume.font,
  showPhoto: defaultResume.showPhoto,
  skills: [],
  languages: [],
  strengths: [],
  availability: "",
  experience: [],
  education: [],
  projects: [],
});

export default function CVBuilder() {
  const [resume, setResume] = useState<ResumeData>(defaultResume);
  const [resumeId, setResumeId] = useState("local-default");
  const [loadId, setLoadId] = useState("");
  const [savedResumes, setSavedResumes] = useState<SavedResume[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState(false);
  const [section, setSection] = useState<Section>("profile");
  const [saved, setSaved] = useState<SaveStatus>("loading");
  const [busy, setBusy] = useState(true);
  const [showPreview, setShowPreview] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [cvLanguage, setCvLanguage] = useState<CVLanguage>("fr");
  const t = editorText[cvLanguage];

  useEffect(() => {
    document.documentElement.lang = cvLanguage;
    document.title = `CV Studio — ${cvLanguage === "fr" ? "Créateur de CV A4" : cvLanguage === "en" ? "A4 CV Builder" : "កម្មវិធីបង្កើតប្រវត្តិរូប A4"}`;
  }, [cvLanguage]);

  useEffect(() => {
    async function initialize() {
      await Promise.all([
        fetch("/api/cv").then(r => {
          if (!r.ok) throw new Error("CV load failed");
          return r.json();
        }).then(r => {
          if (r?.data) {
            setResume({ ...defaultResume, ...r.data });
            if (r.data.cvLanguage === "en" || r.data.cvLanguage === "fr" || r.data.cvLanguage === "km") setCvLanguage(r.data.cvLanguage);
          }
          if (r?.id) setResumeId(r.id);
          setSaved("ready");
        }).catch(error => {
          console.error("CV load failed:", error);
          setSaved("offline");
        }),
        refreshResumes(),
      ]);
      setBusy(false);
    }
    void initialize();
  }, []);

  async function refreshResumes() {
    setListLoading(true);
    try {
      const response = await fetch("/api/cv?list=1", { cache: "no-store" });
      if (!response.ok) throw new Error(`CV list failed: ${response.status}`);
      const resumes: SavedResume[] = await response.json();
      setSavedResumes(resumes);
      setLoadId(current => resumes.some(resume => resume.id === current) ? current : "");
      setListError(false);
    } catch (error) {
      console.error("CV list failed:", error);
      setListError(true);
    } finally {
      setListLoading(false);
    }
  }

  const update = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) => setResume(prev => ({ ...prev, [key]: value }));
  const updateEntry = (kind: "experience" | "education" | "projects", id: string, key: keyof Entry, value: string) =>
    setResume(prev => ({ ...prev, [kind]: prev[kind].map(item => item.id === id ? { ...item, [key]: value } : item) }));
  const addEntry = (kind: "experience" | "education" | "projects") => {
    const entry = blankEntry();
    setResume(prev => ({ ...prev, [kind]: [...prev[kind], entry] }));
    setExpanded(entry.id);
  };
  const deleteEntry = (kind: "experience" | "education" | "projects", id: string) =>
    setResume(prev => ({ ...prev, [kind]: prev[kind].filter(item => item.id !== id) }));

  function resetResume() {
    const confirmed = window.confirm(t.confirmReset);
    if (!confirmed) return;

    setResume(createEmptyResume());
    setResumeId("local-default");
    setLoadId("");
    setSection("profile");
    setExpanded(null);
    setSaved("empty");

    try {
      localStorage.removeItem("cv-studio-draft");
    } catch {
      // Le stockage local peut être indisponible dans certains navigateurs.
    }
  }

  async function save() {
    if (busy || listLoading) return;
    setBusy(true);
    setSaved("saving");
    try {
      const response = await fetch("/api/cv", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: resumeId, title: resume.fullName || t.defaultResume, data: { ...resume, cvLanguage } }) });
      const result = await response.json();
      if (response.status === 404) {
        setSaved("notFound");
        return;
      }
      if (!response.ok) throw new Error(result.error || "CV save failed");
      setResumeId(result.id);
      setSavedResumes(current => [{ id: result.id, title: result.title }, ...current.filter(item => item.id !== result.id)]);
      setLoadId(result.id);
      setSaved("saved");
      await refreshResumes();
    } catch (error) {
      console.error("CV save failed:", error);
      try {
        localStorage.setItem("cv-studio-draft", JSON.stringify({ ...resume, cvLanguage }));
        setSaved("draft");
      } catch (storageError) {
        console.error("CV draft save failed:", storageError);
        setSaved("saveError");
      }
    } finally {
      setBusy(false);
    }
  }

  async function loadResume() {
    if (busy) return;
    const id = loadId.trim();
    if (!id) {
      setSaved("idRequired");
      return;
    }
    if (!window.confirm(t.confirmLoad)) return;
    setBusy(true);
    setSaved("loading");
    try {
      const response = await fetch(`/api/cv?id=${encodeURIComponent(id)}`, { cache: "no-store" });
      if (response.status === 404) {
        setSaved("notFound");
        await refreshResumes();
        return;
      }
      if (!response.ok) throw new Error(`CV load failed: ${response.status}`);
      const result = await response.json();
      setResume({ ...defaultResume, ...result.data });
      setResumeId(result.id);
      if (result.data.cvLanguage === "en" || result.data.cvLanguage === "fr" || result.data.cvLanguage === "km") {
        setCvLanguage(result.data.cvLanguage);
      } else {
        setCvLanguage("fr");
      }
      setSection("profile");
      setExpanded(null);
      setSaved("ready");
    } catch (error) {
      console.error("CV load failed:", error);
      setSaved("loadError");
    } finally {
      setBusy(false);
    }
  }

  async function downloadPDF() {
    const element = document.querySelector(".resume-paper") as HTMLElement | null;
    if (!element) {
      window.alert(t.previewNotFound);
      return;
    }

    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const safeName = (resume.fullName || "Mon-CV").replace(/[^a-zA-Z0-9À-ÿ_-]/g, "-");
      await html2pdf()
        .set({
          filename: `${t.filenamePrefix}-${safeName}.pdf`,
          margin: 0,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(element)
        .save();
    } catch (error) {
      console.error("PDF export failed:", error);
      window.alert(t.pdfError);
    }
  }

  async function uploadPhoto(file?: File) {
    if (!file) return;
    const form = new FormData(); form.append("file", file);
    try {
      const response = await fetch("/api/upload", { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      update("photo", result.url);
    } catch {
      const reader = new FileReader(); reader.onload = () => update("photo", String(reader.result)); reader.readAsDataURL(file);
    }
  }

  const nav: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: t.navProfile, icon: <UserRound size={17}/> },
    { id: "experience", label: t.navExperience, icon: <BriefcaseIcon/> },
    { id: "education", label: t.navEducation, icon: <GraduationIcon/> },
    { id: "projects", label: t.navProjects, icon: <LayoutTemplate size={17}/> },
    { id: "skills", label: t.navSkills, icon: <SparkIcon/> },
    { id: "style", label: t.navStyle, icon: <Palette size={17}/> }
  ];

  return <main className="app-shell" lang={cvLanguage}>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark">CV</span><span>CV Studio<small>{t.appSubtitle}</small></span></a>
      <div className="top-actions"><span className="save-status">{t.status[saved]}</span><button className="btn btn-quiet" onClick={resetResume} title={t.resetTitle} disabled={busy}><RotateCcw size={16}/> {t.reset}</button><button className="btn btn-primary" onClick={save} disabled={busy || listLoading}><Save size={16}/> {t.save}</button><button className="btn btn-dark" onClick={downloadPDF}><Download size={16}/> {t.downloadPdf}</button><button className="btn btn-outline" onClick={() => window.print()}><Printer size={16}/> {t.print}</button></div>
    </header>
    <div className="workspace">
      <aside className="editor">
        <div className="editor-heading"><div><p className="eyebrow">{t.eyebrow}</p><h1>{t.title}</h1><p className="muted">{t.description}</p></div></div>
        <div className="resume-manager">
          <strong>{t.savedCv}</strong>
          <label className="field">{t.currentId}<input readOnly value={resumeId === "local-default" ? t.noId : resumeId}/></label>
          <p className="hint">{t.idHelp}</p>
          <form onSubmit={e => { e.preventDefault(); void loadResume(); }}>
            <label className="field">{t.loadId}<select value={loadId} onChange={e => setLoadId(e.target.value)} disabled={busy || listLoading || savedResumes.length === 0}>
              <option value="">{listLoading ? t.status.loading : !listError && savedResumes.length === 0 ? t.noCvs : t.chooseCv}</option>
              {savedResumes.map(item => <option key={item.id} value={item.id}>{item.title} — {item.id}</option>)}
            </select></label>
            <button type="submit" className="btn btn-outline" disabled={busy || listLoading || !loadId}>{t.load}</button>
          </form>
          <button type="button" className="text-button" onClick={() => void refreshResumes()} disabled={busy || listLoading}>{t.refreshList}</button>
          {listError && <p className="resume-manager-status" role="alert">{t.listError}</p>}
          <p className="resume-manager-status" role="status">{t.status[saved]}</p>
        </div>
        <fieldset className="editor-fields" disabled={busy}>
        <nav className="section-nav">{nav.map(item => <button key={item.id} className={section === item.id ? "nav-item active" : "nav-item"} onClick={() => setSection(item.id)}>{item.icon}<span>{item.label}</span>{section === item.id && <span className="nav-dot"/>}</button>)}</nav>
        <div className="form-area">
          {section === "profile" && <section className="form-section">
            <SectionTitle number="01" title={t.personalTitle} description={t.personalDescription}/>
            <div className="photo-row"><div className="avatar-preview">{resume.photo ? <img src={resume.photo} alt={t.photoAlt}/> : <UserRound size={26}/>}</div><div className="photo-actions"><strong>{t.photo}</strong><p>{t.photoRecommendation}</p><label className="btn btn-outline upload-label">{t.choosePhoto}<input type="file" accept="image/*" onChange={e => uploadPhoto(e.target.files?.[0])}/></label>{resume.photo && <button className="text-button" onClick={() => update("photo", "")}>{t.removePhoto}</button>}</div></div>
            <Field label={t.fullName}><input value={resume.fullName} onChange={e => update("fullName", e.target.value)}/></Field>
            <Field label={t.headline}><input value={resume.headline} onChange={e => update("headline", e.target.value)}/></Field>
            <div className="field-grid"><Field label={t.email}><input type="email" value={resume.email} onChange={e => update("email", e.target.value)}/></Field><Field label={t.phone}><input value={resume.phone} onChange={e => update("phone", e.target.value)}/></Field></div>
            <Field label={t.location}><input value={resume.location} onChange={e => update("location", e.target.value)}/></Field>
            <div className="field-grid"><Field label={t.linkedin}><input value={resume.linkedin} onChange={e => update("linkedin", e.target.value)} placeholder="linkedin.com/in/…"/></Field><Field label={t.portfolio}><input value={resume.github} onChange={e => update("github", e.target.value)}/></Field></div>
            <Field label={t.summary}><textarea rows={5} value={resume.summary} onChange={e => update("summary", e.target.value)}/><Hint>{t.summaryHint}</Hint></Field>
            <Field label={t.availability}><input value={resume.availability} onChange={e => update("availability", e.target.value)}/></Field>
          </section>}
          {section === "experience" && <EntriesSection title={t.experienceTitle} description={t.experienceDescription} items={resume.experience} kind="experience" updateEntry={updateEntry} addEntry={addEntry} deleteEntry={deleteEntry} expanded={expanded} setExpanded={setExpanded} text={t}/>}
          {section === "education" && <EntriesSection title={t.educationTitle} description={t.educationDescription} items={resume.education} kind="education" updateEntry={updateEntry} addEntry={addEntry} deleteEntry={deleteEntry} expanded={expanded} setExpanded={setExpanded} text={t}/>}
          {section === "projects" && <EntriesSection title={t.projectsTitle} description={t.projectsDescription} items={resume.projects} kind="projects" updateEntry={updateEntry} addEntry={addEntry} deleteEntry={deleteEntry} expanded={expanded} setExpanded={setExpanded} text={t}/>}
          {section === "skills" && <section className="form-section">
            <SectionTitle number="05" title={t.skillsTitle} description={t.skillsDescription}/>
            <Field label={t.skillsLabel}><textarea rows={10} value={resume.skills.join("\n")} onChange={e => update("skills", e.target.value.split("\n").map(s => s.trim()).filter(Boolean))}/><Hint>{t.linesHint}</Hint></Field>
            <div className="subheading"><h3>{t.languages}</h3><button className="btn btn-outline btn-small" onClick={() => update("languages", [...resume.languages, { id: uid(), name: "", level: "" }])}><Plus size={14}/> {t.add}</button></div>
            {resume.languages.map(lang => <div className="language-row" key={lang.id}><input aria-label={t.language} value={lang.name} placeholder={t.language} onChange={e => update("languages", resume.languages.map(l => l.id === lang.id ? {...l, name: e.target.value} : l))}/><input aria-label={t.level} value={lang.level} placeholder={t.level} onChange={e => update("languages", resume.languages.map(l => l.id === lang.id ? {...l, level: e.target.value} : l))}/><button className="icon-button danger" aria-label={t.deleteLanguage} onClick={() => update("languages", resume.languages.filter(l => l.id !== lang.id))}><Trash2 size={15}/></button></div>)}
            <Field label={t.strengths}><textarea rows={4} value={resume.strengths.join("\n")} onChange={e => update("strengths", e.target.value.split("\n").map(s => s.trim()).filter(Boolean))}/></Field>
          </section>}
          {section === "style" && <section className="form-section">
            <SectionTitle number="06" title={t.styleTitle} description={t.styleDescription}/><p className="hint">{t.languageHint}</p>
            <Field label={t.mainColor}><div className="color-row"><input className="color-input" type="color" value={resume.theme} onChange={e => update("theme", e.target.value)}/><input value={resume.theme} onChange={e => update("theme", e.target.value)} aria-label={t.colorCode}/></div><div className="swatches">{["#245c73","#164e63","#2563eb","#6d28d9","#0f766e","#b45309","#374151","#9f1239"].map(color => <button key={color} aria-label={color} className={`swatch ${resume.theme === color ? "chosen" : ""}`} style={{background:color}} onClick={() => update("theme", color)}/>)}</div></Field>
            <Field label={t.layout}><div className="layout-options"><button className={resume.layout === "sidebar" ? "layout-option chosen" : "layout-option"} onClick={() => update("layout","sidebar")}><LayoutTemplate/><strong>{t.sidebar}</strong><small>{t.sidebarDescription}</small></button><button className={resume.layout === "classic" ? "layout-option chosen" : "layout-option"} onClick={() => update("layout","classic")}><LayoutTemplate/><strong>{t.classic}</strong><small>{t.classicDescription}</small></button></div></Field>
            <Field label={t.font}><select value={resume.font} onChange={e => update("font", e.target.value)}><option>Arial</option><option>Inter</option><option>Georgia</option><option>Verdana</option><option>Trebuchet MS</option></select></Field>
            <label className="toggle-row"><span><strong>{t.showPhoto}</strong><small>{t.showPhotoDescription}</small></span><input type="checkbox" checked={resume.showPhoto} onChange={e => update("showPhoto", e.target.checked)}/></label>
            <div className="print-note"><Printer size={18}/><div><strong>{t.paperFormat}</strong><p>{t.paperAdvice}</p></div></div>
          </section>}
        </div>
        </fieldset>
        <footer className="editor-footer"><span>CV Studio <span className="muted">{t.footerFormat}</span></span><button className="btn btn-primary" onClick={() => window.print()}><Printer size={16}/> {t.exportPrint}</button></footer>
      </aside>
      <section className={`preview-panel ${showPreview ? "" : "preview-hidden"}`}>
        <div className="preview-toolbar"><div><span className="live-dot"/> <strong>{t.preview}</strong><span className="muted">{t.portraitA4}</span></div><div className="preview-tools"><div className="language-switch" role="group" aria-label={t.languageSelector}>{([{ code: "fr", label: "Français" }, { code: "en", label: "English" }, { code: "km", label: "ខ្មែរ" }] as const).map(language => <button key={language.code} type="button" className={cvLanguage === language.code ? "active" : ""} aria-pressed={cvLanguage === language.code} onClick={() => setCvLanguage(language.code)} disabled={busy}>{language.label}</button>)}</div><button className="icon-button" onClick={() => setShowPreview(!showPreview)} title={t.togglePreview} aria-label={t.togglePreview}><Eye size={17}/></button><button className="btn btn-outline btn-small" onClick={downloadPDF}><Download size={15}/> {t.downloadPdf}</button></div></div>
        {showPreview ? <div className="paper-stage"><ResumePreview resume={resume} language={cvLanguage}/></div> : <button className="show-preview" onClick={() => setShowPreview(true)}><Eye size={17}/> {t.showPreview}</button>}
      </section>
    </div>
  </main>;
}

function BriefcaseIcon(){ return <span className="nav-emoji">▣</span>; }
function GraduationIcon(){ return <span className="nav-emoji">⌑</span>; }
function SparkIcon(){ return <span className="nav-emoji">✳</span>; }
function SectionTitle({number,title,description}:{number:string,title:string,description:string}){return <div className="section-title"><span>{number}</span><div><h2>{title}</h2><p>{description}</p></div></div>}
function Field({label,children}:{label:string,children:React.ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
function Hint({children}:{children:React.ReactNode}){return <small className="hint">{children}</small>}

function EntriesSection({title,description,items,kind,updateEntry,addEntry,deleteEntry,expanded,setExpanded,text}:{title:string;description:string;items:Entry[];kind:"experience"|"education"|"projects";updateEntry:(kind:"experience"|"education"|"projects",id:string,key:keyof Entry,value:string)=>void;addEntry:(kind:"experience"|"education"|"projects")=>void;deleteEntry:(kind:"experience"|"education"|"projects",id:string)=>void;expanded:string|null;setExpanded:(id:string|null)=>void;text:(typeof editorText)[CVLanguage]}) {
  const addLabel = kind === "experience" ? text.addExperience : kind === "education" ? text.addEducation : text.addProject;
  return <section className="form-section">
    <SectionTitle number={kind === "experience" ? "02" : kind === "education" ? "03" : "04"} title={title} description={description}/>
    {items.map((item, index) => <article className="entry-card" key={item.id}>
      <button className="entry-head" onClick={() => setExpanded(expanded === item.id ? null : item.id)}>
        <span className="entry-index">{String(index + 1).padStart(2, "0")}</span>
        <span className="entry-summary"><strong>{item.title || text.newItem}</strong><small>{item.organization || text.organization}{item.start || item.end ? ` · ${item.start} – ${item.end}` : ""}</small></span>
        {expanded === item.id ? <ChevronUp size={17}/> : <ChevronDown size={17}/>}
      </button>
      {expanded === item.id && <div className="entry-fields">
        <Field label={text.itemTitle}><input value={item.title} onChange={e => updateEntry(kind, item.id, "title", e.target.value)}/></Field>
        <Field label={text.company}><input value={item.organization} onChange={e => updateEntry(kind, item.id, "organization", e.target.value)}/></Field>
        <Field label={text.place}><input value={item.location || ""} onChange={e => updateEntry(kind, item.id, "location", e.target.value)}/></Field>
        <div className="field-grid">
          <Field label={text.startDate}><input value={item.start || ""} onChange={e => updateEntry(kind, item.id, "start", e.target.value)} placeholder="2022"/></Field>
          <Field label={text.endDate}><input value={item.end || ""} onChange={e => updateEntry(kind, item.id, "end", e.target.value)} placeholder={text.current}/></Field>
        </div>
        <Field label={text.descriptionField}><textarea rows={5} value={item.description} onChange={e => updateEntry(kind, item.id, "description", e.target.value)}/></Field>
        <button className="text-button danger-text" onClick={() => deleteEntry(kind, item.id)}><Trash2 size={14}/> {text.deleteItem}</button>
      </div>}
    </article>)}
    <button className="add-entry" onClick={() => addEntry(kind)}><Plus size={17}/> {addLabel}</button>
  </section>;
}

const cvLabels = {
  fr: {
    contact: "CONTACT", location: "Localisation", phone: "Téléphone", email: "E-mail", linkedin: "LinkedIn", github: "GitHub",
    skills: "COMPÉTENCES", languages: "LANGUES", strengths: "ATOUTS", availability: "DISPONIBILITÉ", profile: "PROFIL PROFESSIONNEL",
    projects: "PROJETS & RÉALISATIONS", itProjects: "PROJETS IT & NUMÉRIQUES", experience: "EXPÉRIENCE PROFESSIONNELLE",
    education: "FORMATION & DIPLÔMES", languagesStrengths: "LANGUES & ATOUTS", yourName: "", photo: "Photo", strengthsOnly: "ATOUTS",
  },
  en: {
    contact: "CONTACT", location: "Location", phone: "Phone", email: "Email", linkedin: "LinkedIn", github: "GitHub",
    skills: "SKILLS", languages: "LANGUAGES", strengths: "STRENGTHS", availability: "AVAILABILITY", profile: "PROFESSIONAL PROFILE",
    projects: "PROJECTS & ACHIEVEMENTS", itProjects: "IT & DIGITAL PROJECTS", experience: "PROFESSIONAL EXPERIENCE",
    education: "EDUCATION & QUALIFICATIONS", languagesStrengths: "LANGUAGES", yourName: "", photo: "Photo", strengthsOnly: "STRENGTHS",
  },
  km: {
    contact: "ទំនាក់ទំនង", location: "ទីតាំង", phone: "ទូរស័ព្ទ", email: "អ៊ីមែល", linkedin: "LinkedIn", github: "GitHub",
    skills: "ជំនាញ", languages: "ភាសា", strengths: "ចំណុចខ្លាំង", availability: "ភាពអាចធ្វើការ", profile: "ប្រវត្តិរូបវិជ្ជាជីវៈ",
    projects: "គម្រោង និងសមិទ្ធផល", itProjects: "គម្រោង IT និងឌីជីថល", experience: "បទពិសោធន៍ការងារ",
    education: "ការអប់រំ និងសញ្ញាបត្រ", languagesStrengths: "ភាសា និងចំណុចខ្លាំង", yourName: "", photo: "រូបថត", strengthsOnly: "ចំណុចខ្លាំង",
  },
} as const;

function ResumePreview({resume, language}: {resume: ResumeData; language: CVLanguage}) {
  const sidebar = resume.layout === "sidebar";
  const t = cvLabels[language];
  const experiences = resume.experience.filter(hasEntryContent);
  const education = resume.education.filter(hasEntryContent);
  const projects = resume.projects.filter(hasEntryContent);
  const skills = resume.skills.map(s => s.trim()).filter(Boolean);
  const languages = resume.languages.filter(l => l.name.trim() || l.level.trim());
  const strengths = resume.strengths.map(s => s.trim()).filter(Boolean);
  const contacts = [resume.email, resume.phone, resume.location, resume.linkedin, resume.github].filter(v => v?.trim());
  const hasIdentity = Boolean(resume.fullName.trim() || resume.headline.trim() || (resume.showPhoto && resume.photo));
  const hasProfile = Boolean(resume.summary.trim());
  const hasContact = Boolean(resume.location.trim() || resume.phone.trim() || resume.email.trim() || resume.linkedin.trim() || resume.github.trim());
  const hasSidebarContent = hasContact || skills.length > 0 || languages.length > 0 || strengths.length > 0 || Boolean(resume.availability.trim());
  const useSidebarLayout = sidebar && hasSidebarContent;
  const hasFooter = Boolean(resume.fullName.trim() || resume.location.trim() || resume.headline.trim());

  return <article lang={language} className={`resume-paper ${useSidebarLayout ? "resume-sidebar" : "resume-classic"} ${language === "km" ? "resume-khmer" : ""}`} style={{"--accent": resume.theme, fontFamily: language === "km" ? `"Noto Sans Khmer", ${resume.font}, sans-serif` : resume.font} as React.CSSProperties}>
    {hasIdentity && <header className="resume-header">
      {resume.showPhoto && resume.photo && <img className="resume-photo" src={resume.photo} alt={t.photo}/>}
      {(resume.fullName.trim() || resume.headline.trim()) && <div className="resume-name">{resume.fullName.trim() && <h1>{resume.fullName}</h1>}{resume.headline.trim() && <p>{resume.headline}</p>}</div>}
      {!useSidebarLayout && contacts.length > 0 && <div className="resume-contact">{contacts.join("  •  ")}</div>}
    </header>}
    {useSidebarLayout ? <div className="resume-columns">
      <aside className="resume-side">
        {hasContact && <ResumeSection title={t.contact}><ContactLine label={t.location} value={resume.location}/><ContactLine label={t.phone} value={resume.phone}/><ContactLine label={t.email} value={resume.email}/><ContactLine label={t.linkedin} value={resume.linkedin}/><ContactLine label={t.github} value={resume.github}/></ResumeSection>}
        {skills.length > 0 && <ResumeSection title={t.skills}><ul className="resume-bullets">{skills.map((skill, i) => <li key={`${skill}-${i}`}>{skill}</li>)}</ul></ResumeSection>}
        {languages.length > 0 && <ResumeSection title={t.languages}><ul className="resume-languages">{languages.map((lang, i) => <li key={lang.id || `${lang.name}-${i}`}>{lang.name.trim() && <strong>{lang.name}</strong>}{lang.level.trim() && <span>{lang.level}</span>}</li>)}</ul></ResumeSection>}
        {strengths.length > 0 && <ResumeSection title={t.strengths}><ul className="resume-bullets">{strengths.map((strength, i) => <li key={`${strength}-${i}`}>{strength}</li>)}</ul></ResumeSection>}
        {resume.availability.trim() && <ResumeSection title={t.availability}><p>{resume.availability}</p></ResumeSection>}
      </aside>
      <div className="resume-main">
        {hasProfile && <ResumeSection title={t.profile}><p>{resume.summary}</p></ResumeSection>}
        {projects.length > 0 && <ResumeEntries title={t.itProjects} entries={projects}/> }
        {experiences.length > 0 && <ResumeEntries title={t.experience} entries={experiences}/>}
        {education.length > 0 && <ResumeEntries title={t.education} entries={education}/>}
      </div>
    </div> : <div className="resume-classic-body">
      {hasProfile && <ResumeSection title={t.profile}><p>{resume.summary}</p></ResumeSection>}
      {experiences.length > 0 && <ResumeEntries title={t.experience} entries={experiences}/>}
      {projects.length > 0 && <ResumeEntries title={t.projects} entries={projects}/>}
      {education.length > 0 && <ResumeEntries title={t.education} entries={education}/>}
      {(skills.length > 0 || languages.length > 0 || strengths.length > 0) && <div className="classic-bottom">
        {skills.length > 0 && <ResumeSection title={t.skills}><p>{skills.join(" · ")}</p></ResumeSection>}
        {languages.length > 0 && <ResumeSection title={t.languages}><p>{languages.map(l => [l.name.trim(), l.level.trim() ? `(${l.level})` : ""].filter(Boolean).join(" ")).filter(Boolean).join(" · ")}</p></ResumeSection>}
        {strengths.length > 0 && <ResumeSection title={t.strengthsOnly}><p>{strengths.join(" · ")}</p></ResumeSection>}
      </div>}
      {resume.availability.trim() && <ResumeSection title={t.availability}><p>{resume.availability}</p></ResumeSection>}
    </div>}
    {hasFooter && <footer className="resume-footer">{[resume.fullName, resume.location, resume.headline].map(v => v.trim()).filter(Boolean).map((v, i) => <span key={`${v}-${i}`}>{i > 0 && <> <span>•</span> </>}{v}</span>)}</footer>}
  </article>;
}

function hasEntryContent(entry: Entry) {
  return Boolean(entry.title?.trim() || entry.organization?.trim() || entry.location?.trim() || entry.start?.trim() || entry.end?.trim() || entry.description?.trim());
}

function ContactLine({label, value}: {label: string; value: string}) {
  return value?.trim() ? <div className="contact-line"><small>{label}</small><span>{value}</span></div> : null;
}
function ResumeSection({title, children}: {title: string; children: React.ReactNode}) {
  return <section className="resume-section"><h2>{title}</h2>{children}</section>;
}
function ResumeEntries({title, entries}: {title: string; entries: Entry[]}) {
  const filledEntries = entries.filter(hasEntryContent);
  if (filledEntries.length === 0) return null;
  return <ResumeSection title={title}><div className="resume-entries">{filledEntries.map(e => <article className="resume-entry" key={e.id}>
    {(e.title?.trim() || e.start?.trim() || e.end?.trim()) && <div className="entry-top">{e.title?.trim() && <strong>{e.title}</strong>}<span>{[e.start, e.end].filter(v => v?.trim()).join(" – ")}</span></div>}
    {[e.organization, e.location].some(v => v?.trim()) && <div className="entry-org">{[e.organization, e.location].filter(v => v?.trim()).join(" • ")}</div>}
    {e.description?.trim() && <p>{e.description}</p>}
  </article>)}</div></ResumeSection>;
}
