'use client'

import React from "react"
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { X, Upload, Check, ChevronRight, ChevronLeft, Sparkles, Calendar, Briefcase, Code, DollarSign, Globe2, FileText, Camera, CheckCircle2, Phone } from 'lucide-react'
import PublicNavbar from '@/components/public-navbar'
import LanguageMenu from '@/components/language-menu'
import { useEngineerPortalTranslation } from '@/hooks/useEngineerPortalTranslation'

export default function ProfileSetup() {
  const router = useRouter()
  const { t, language } = useEngineerPortalTranslation()
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState({
    specializations: [] as string[],
    experience: '',
    skills: '',
    hourlyRate: '',
    halfDayRate: '',
    fullDayRate: '',
    languages: [] as { language: string; level: string }[],
    availability: '',
    cv: '',
    profilePicture: '',
    cvFileName: '',
    profilePictureFileName: '',
    dateOfBirthDay: '',
    dateOfBirthMonth: '',
    dateOfBirthYear: '',
    country: '',
    city: '',
    phoneNumber: '',
    phoneCountryCode: '',
    whatsappNumber: '',
    whatsappCountryCode: '',
    linkedinUsername: '',
    facebookUsername: '',
  })
  const [user, setUser] = useState<any>(null)
  const [languageInput, setLanguageInput] = useState('')
  const [languageLevel, setLanguageLevel] = useState('Fluent')
  const [languageSuggestions, setLanguageSuggestions] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [skillSuggestions, setSkillSuggestions] = useState<string[]>([])
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [citySearch, setCitySearch] = useState('')
  const [showCityDropdown, setShowCityDropdown] = useState(false)
  const [citySuggestions, setCitySuggestions] = useState<string[]>([])
  const [error, setError] = useState('')
  const [isAnimating, setIsAnimating] = useState(false)

  const languageList = [
    'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese',
    'Russian', 'Chinese', 'Japanese', 'Korean', 'Arabic', 'Hindi',
    'Dutch', 'Swedish', 'Polish', 'Turkish', 'Greek', 'Hebrew',
    'Czech', 'Hungarian', 'Romanian', 'Vietnamese', 'Thai', 'Indonesian',
    'Tagalog', 'Urdu', 'Bengali', 'Punjabi', 'Marathi', 'Gujarati',
    'Afrikaans', 'Albanian', 'Amharic', 'Armenian', 'Azerbaijani',
    'Basque', 'Belarusian', 'Bosnian', 'Bulgarian', 'Burmese',
    'Catalan', 'Cebuano', 'Croatian', 'Danish', 'Estonian',
    'Finnish', 'Galician', 'Georgian', 'Haitian Creole', 'Hausa',
    'Irish', 'Icelandic', 'Igbo', 'Indonesian', 'Javanese',
    'Kannada', 'Kazakh', 'Khmer', 'Kurdish', 'Kyrgyz',
    'Lao', 'Latvian', 'Lithuanian', 'Luxembourgish', 'Macedonian',
    'Malagasy', 'Malay', 'Malayalam', 'Maltese', 'Maori', 'Mongolian',
    'Nepali', 'Norwegian', 'Odia', 'Oromo', 'Pashto', 'Persian',
    'Punjabi', 'Serbian', 'Shona', 'Sindhi', 'Sinhala', 'Slovak',
    'Slovenian', 'Somali', 'Sundanese', 'Swahili', 'Tajik', 'Tamil',
    'Tatar', 'Telugu', 'Tigrinya', 'Turkmen', 'Ukrainian',
    'Uyghur', 'Uzbek', 'Welsh', 'Xhosa', 'Yiddish', 'Yoruba', 'Zulu'
  ]

  const countriesAndCities: Record<string, string[]> = {
    'Afghanistan': ['Kabul', 'Kandahar', 'Herat', 'Mazar-i-Sharif'],
    'Albania': ['Tirana', 'Durrës', 'Vlorë', 'Shkodër'],
    'Algeria': ['Algiers', 'Oran', 'Constantine', 'Annaba'],
    'Andorra': ['Andorra la Vella'],
    'Angola': ['Luanda', 'Lobito', 'Benguela', 'Huambo'],
    'Argentina': ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza'],
    'Armenia': ['Yerevan', 'Gyumri', 'Vanadzor', 'Armavir'],
    'Australia': ['Sydney', 'Melbourne', 'Brisbane', 'Perth'],
    'Austria': ['Vienna', 'Graz', 'Linz', 'Salzburg'],
    'Azerbaijan': ['Baku', 'Ganja', 'Sumgait', 'Quba'],
    'Bahamas': ['Nassau', 'Freeport', 'Marsh Harbour'],
    'Bahrain': ['Manama', 'Riffa', 'Muharraq', 'Hamad Town'],
    'Bangladesh': ['Dhaka', 'Chittagong', 'Khulna', 'Rajshahi'],
    'Barbados': ['Bridgetown', 'Oistins', 'Holetown'],
    'Belarus': ['Minsk', 'Brest', 'Grodno', 'Vitebsk'],
    'Belgium': ['Brussels', 'Antwerp', 'Ghent', 'Charleroi'],
    'Belize': ['Belmopan', 'Belize City', 'San Ignacio'],
    'Benin': ['Cotonou', 'Porto-Novo', 'Abomey', 'Parakou'],
    'Bhutan': ['Thimphu', 'Paro', 'Punakha'],
    'Bolivia': ['La Paz', 'Santa Cruz', 'Cochabamba', 'Oruro'],
    'Bosnia and Herzegovina': ['Sarajevo', 'Banja Luka', 'Zenica', 'Tuzla'],
    'Botswana': ['Gaborone', 'Francistown', 'Molepolole', 'Selibe-Phikwe'],
    'Brazil': ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador'],
    'Brunei': ['Bandar Seri Begawan', 'Kuala Belait', 'Tutong'],
    'Bulgaria': ['Sofia', 'Plovdiv', 'Varna', 'Burgas'],
    'Burkina Faso': ['Ouagadougou', 'Bobo-Dioulasso', 'Koudougou', 'Ouahigouya'],
    'Burundi': ['Gitega', 'Bujumbura', 'Muyinga', 'Ngozi'],
    'Cambodia': ['Phnom Penh', 'Siem Reap', 'Battambang', 'Kampong Cham'],
    'Cameroon': ['Yaoundé', 'Douala', 'Kumba', 'Bafoussam'],
    'Canada': ['Toronto', 'Vancouver', 'Montreal', 'Calgary'],
    'Cape Verde': ['Praia', 'Mindelo', 'Santa Maria'],
    'Central African Republic': ['Bangui', 'Berberati', 'Carnot'],
    'Chad': ['N\'Djamena', 'Sarh', 'Moundou', 'Abéché'],
    'Chile': ['Santiago', 'Valparaíso', 'Concepción', 'La Serena'],
    'China': ['Shanghai', 'Beijing', 'Guangzhou', 'Shenzhen'],
    'Colombia': ['Bogotá', 'Medellín', 'Cali', 'Barranquilla'],
    'Comoros': ['Moroni', 'Mutsamudu', 'Fomboni'],
    'Congo': ['Brazzaville', 'Pointe-Noire', 'Dolisie', 'Ouesso'],
    'Costa Rica': ['San José', 'San Francisco', 'Heredia', 'Cartago'],
    'Croatia': ['Zagreb', 'Split', 'Rijeka', 'Osijek'],
    'Cuba': ['Havana', 'Santiago de Cuba', 'Camagüey', 'Holguín'],
    'Cyprus': ['Nicosia', 'Limassol', 'Larnaca', 'Paphos'],
    'Czech Republic': ['Prague', 'Brno', 'Ostrava', 'Plzeň'],
    'Denmark': ['Copenhagen', 'Aarhus', 'Odense', 'Aalborg'],
    'Djibouti': ['Djibouti City', 'Arta', 'Tadjourah'],
    'Dominica': ['Roseau', 'Portsmouth', 'Marigot'],
    'Dominican Republic': ['Santo Domingo', 'Santiago', 'La Romana', 'San Pedro de Macorís'],
    'East Timor': ['Dili', 'Baucau', 'Lospalos'],
    'Ecuador': ['Quito', 'Guayaquil', 'Cuenca', 'Ambato'],
    'Egypt': ['Cairo', 'Alexandria', 'Giza', 'Shubra El-Kheima'],
    'El Salvador': ['San Salvador', 'Santa Ana', 'San Miguel', 'Soyapango'],
    'Equatorial Guinea': ['Malabo', 'Bata', 'Ebebiyin'],
    'Eritrea': ['Asmara', 'Keren', 'Massawa'],
    'Estonia': ['Tallinn', 'Tartu', 'Narva', 'Sillamäe'],
    'Ethiopia': ['Addis Ababa', 'Dire Dawa', 'Adama', 'Mek\'ele'],
    'Fiji': ['Suva', 'Nadi', 'Lautoka'],
    'Finland': ['Helsinki', 'Espoo', 'Tampere', 'Vantaa'],
    'France': ['Paris', 'Marseille', 'Lyon', 'Toulouse'],
    'Gabon': ['Libreville', 'Port-Gentil', 'Franceville'],
    'Gambia': ['Banjul', 'Serekunda', 'Bakau'],
    'Georgia': ['Tbilisi', 'Kutaisi', 'Batumi', 'Gori'],
    'Germany': ['Berlin', 'Munich', 'Hamburg', 'Cologne'],
    'Ghana': ['Accra', 'Kumasi', 'Sekondi-Takoradi', 'Tamale'],
    'Greece': ['Athens', 'Thessaloniki', 'Patras', 'Heraklion'],
    'Grenada': ['St. George\'s', 'Grenville', 'Sauteurs'],
    'Guatemala': ['Guatemala City', 'Quetzaltenango', 'Escuintla', 'Mixco'],
    'Guinea': ['Conakry', 'Kindia', 'Mamou', 'Siguiri'],
    'Guinea-Bissau': ['Bissau', 'Bafatá', 'Gabu'],
    'Guyana': ['Georgetown', 'Linden', 'New Amsterdam'],
    'Haiti': ['Port-au-Prince', 'Cap-Haïtien', 'Gonaïves'],
    'Honduras': ['Tegucigalpa', 'San Pedro Sula', 'La Ceiba', 'Choloma'],
    'Hong Kong': ['Hong Kong', 'Kowloon', 'New Territories'],
    'Hungary': ['Budapest', 'Debrecen', 'Szeged', 'Pécs'],
    'Iceland': ['Reykjavik', 'Hafnarfjörður', 'Kópavogur'],
    'India': ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad'],
    'Indonesia': ['Jakarta', 'Surabaya', 'Bandung', 'Medan'],
    'Iran': ['Tehran', 'Isfahan', 'Mashhad', 'Shiraz'],
    'Iraq': ['Baghdad', 'Basra', 'Mosul', 'Kirkuk'],
    'Ireland': ['Dublin', 'Cork', 'Limerick', 'Galway'],
    'Israel': ['Jerusalem', 'Tel Aviv', 'Haifa', 'Beersheba'],
    'Italy': ['Rome', 'Milan', 'Naples', 'Turin'],
    'Ivory Coast': ['Abidjan', 'Yamoussoukro', 'Gagnoa', 'San-Pédro'],
    'Jamaica': ['Kingston', 'Spanish Town', 'Montego Bay'],
    'Japan': ['Tokyo', 'Osaka', 'Yokohama', 'Kobe'],
    'Jordan': ['Amman', 'Zarqa', 'Irbid', 'Aqaba'],
    'Kazakhstan': ['Nur-Sultan', 'Almaty', 'Karaganda', 'Aktobe'],
    'Kenya': ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru'],
    'Kiribati': ['Tarawa', 'Betio'],
    'Kuwait': ['Kuwait City', 'Salmiya', 'Hawalli'],
    'Kyrgyzstan': ['Bishkek', 'Osh', 'Jalal-Abad'],
    'Laos': ['Vientiane', 'Luang Prabang', 'Pakse'],
    'Latvia': ['Riga', 'Daugavpils', 'Liepaja', 'Jelgava'],
    'Lebanon': ['Beirut', 'Tripoli', 'Sidon', 'Tyre'],
    'Lesotho': ['Maseru', 'Teyateyaneng', 'Mafeteng'],
    'Liberia': ['Monrovia', 'Gbarnga', 'Kakata'],
    'Libya': ['Tripoli', 'Benghazi', 'Misrata', 'Zliten'],
    'Liechtenstein': ['Vaduz', 'Schaan', 'Triesen'],
    'Lithuania': ['Vilnius', 'Kaunas', 'Klaipėda', 'Šiauliai'],
    'Luxembourg': ['Luxembourg City', 'Esch-sur-Alzette', 'Differdange'],
    'Macao': ['Macau', 'Taipa', 'Coloane'],
    'Madagascar': ['Antananarivo', 'Antsirabe', 'Toliara', 'Fianarantsoa'],
    'Malawi': ['Lilongwe', 'Blantyre', 'Mzuzu', 'Zomba'],
    'Malaysia': ['Kuala Lumpur', 'George Town', 'Ipoh', 'Shah Alam'],
    'Maldives': ['Malé', 'Addu City'],
    'Mali': ['Bamako', 'Kayes', 'Ségou', 'Sikasso'],
    'Malta': ['Valletta', 'Birkirkara', 'Mosta'],
    'Marshall Islands': ['Majuro', 'Ebeye'],
    'Mauritania': ['Nouakchott', 'Nouadhibou', 'Atar'],
    'Mauritius': ['Port Louis', 'Beau Bassin', 'Vacoas-Phoenix'],
    'Mexico': ['Mexico City', 'Guadalajara', 'Cancún', 'Monterrey'],
    'Micronesia': ['Palikir', 'Kolonia', 'Weno'],
    'Moldova': ['Chișinău', 'Tiraspol', 'Bălți'],
    'Monaco': ['Monaco'],
    'Mongolia': ['Ulaanbaatar', 'Darkhan', 'Erdenet'],
    'Montenegro': ['Podgorica', 'Nikšić', 'Pljevlja'],
    'Morocco': ['Rabat', 'Casablanca', 'Marrakech', 'Tangier'],
    'Mozambique': ['Maputo', 'Matola', 'Beira', 'Nampula'],
    'Myanmar': ['Naypyidaw', 'Yangon', 'Mandalay', 'Bagan'],
    'Namibia': ['Windhoek', 'Walvis Bay', 'Swakopmund'],
    'Nauru': ['Nauru'],
    'Nepal': ['Kathmandu', 'Pokhara', 'Lalitpur', 'Bhaktapur'],
    'Netherlands': ['Amsterdam', 'Rotterdam', 'The Hague', 'Utrecht'],
    'New Zealand': ['Auckland', 'Wellington', 'Christchurch', 'Dunedin'],
    'Nicaragua': ['Managua', 'León', 'Granada', 'Masaya'],
    'Niger': ['Niamey', 'Zinder', 'Maradi', 'Tahoua'],
    'Nigeria': ['Lagos', 'Abuja', 'Kano', 'Ibadan'],
    'North Korea': ['Pyongyang', 'Wonsan', 'Nampo'],
    'North Macedonia': ['Skopje', 'Kumanovo', 'Bitola'],
    'Norway': ['Oslo', 'Bergen', 'Trondheim', 'Stavanger'],
    'Oman': ['Muscat', 'Salalah', 'Nizwa'],
    'Pakistan': ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi'],
    'Palau': ['Ngerulmud', 'Koror'],
    'Palestine': ['Ramallah', 'Gaza City', 'Bethlehem'],
    'Panama': ['Panama City', 'San Miguelito', 'Colón'],
    'Papua New Guinea': ['Port Moresby', 'Lae', 'Madang'],
    'Paraguay': ['Asunción', 'Ciudad del Este', 'Encarnación'],
    'Peru': ['Lima', 'Arequipa', 'Cusco', 'Trujillo'],
    'Philippines': ['Manila', 'Quezon City', 'Davao', 'Cebu'],
    'Poland': ['Warsaw', 'Kraków', 'Wrocław', 'Poznań'],
    'Portugal': ['Lisbon', 'Porto', 'Cascais', 'Setúbal'],
    'Qatar': ['Doha', 'Al Rayyan', 'Umm Salal Muhammad'],
    'Romania': ['Bucharest', 'Cluj-Napoca', 'Timișoara', 'Iași'],
    'Russia': ['Moscow', 'Saint Petersburg', 'Novosibirsk', 'Yekaterinburg'],
    'Rwanda': ['Kigali', 'Butare', 'Gitarama'],
    'Saint Kitts and Nevis': ['Basseterre', 'Charlestown'],
    'Saint Lucia': ['Castries', 'Vieux Fort'],
    'Saint Vincent and the Grenadines': ['Kingstown', 'Georgetown'],
    'Samoa': ['Apia', 'Salelologa'],
    'San Marino': ['San Marino'],
    'Sao Tome and Principe': ['São Tomé', 'Santo António'],
    'Saudi Arabia': ['Riyadh', 'Jeddah', 'Mecca', 'Medina'],
    'Senegal': ['Dakar', 'Kaolack', 'Tambacounda', 'Kolda'],
    'Serbia': ['Belgrade', 'Novi Sad', 'Niš', 'Kragujevac'],
    'Seychelles': ['Victoria', 'Beau Vallon'],
    'Sierra Leone': ['Freetown', 'Bo', 'Kenema'],
    'Singapore': ['Singapore'],
    'Slovakia': ['Bratislava', 'Košice', 'Prešov', 'Žilina'],
    'Slovenia': ['Ljubljana', 'Maribor', 'Celje'],
    'Solomon Islands': ['Honiara', 'Auki'],
    'Somalia': ['Mogadishu', 'Hargeisa', 'Kismayo'],
    'South Africa': ['Johannesburg', 'Cape Town', 'Durban', 'Pretoria'],
    'South Korea': ['Seoul', 'Busan', 'Incheon', 'Daegu'],
    'South Sudan': ['Juba', 'Malakal', 'Wau'],
    'Spain': ['Madrid', 'Barcelona', 'Valencia', 'Seville'],
    'Sri Lanka': ['Colombo', 'Kandy', 'Galle', 'Jaffna'],
    'Sudan': ['Khartoum', 'Omdurman', 'Port Sudan'],
    'Suriname': ['Paramaribo', 'Lelydorp', 'Lelydorp'],
    'Sweden': ['Stockholm', 'Gothenburg', 'Malmö', 'Uppsala'],
    'Switzerland': ['Zurich', 'Geneva', 'Basel', 'Bern'],
    'Syria': ['Damascus', 'Aleppo', 'Homs', 'Latakia'],
    'Taiwan': ['Taipei', 'Kaohsiung', 'Taichung', 'Tainan'],
    'Tajikistan': ['Dushanbe', 'Khujand', 'Khorog'],
    'Tanzania': ['Dar es Salaam', 'Dodoma', 'Mwanza', 'Zanzibar'],
    'Thailand': ['Bangkok', 'Chiang Mai', 'Phuket', 'Pattaya'],
    'Togo': ['Lomé', 'Sokodé', 'Kpalimé'],
    'Tonga': ['Nuku\'alofa', 'Neiafu'],
    'Trinidad and Tobago': ['Port of Spain', 'San Fernando', 'Arima'],
    'Tunisia': ['Tunis', 'Sfax', 'Sousse', 'Bizerte'],
    'Turkey': ['Istanbul', 'Ankara', 'Izmir', 'Bursa'],
    'Turkmenistan': ['Ashgabat', 'Türkmenabat', 'Balkanabat'],
    'Tuvalu': ['Funafuti'],
    'Uganda': ['Kampala', 'Gulu', 'Lira', 'Mbarara'],
    'Ukraine': ['Kyiv', 'Kharkiv', 'Odesa', 'Dnipro'],
    'United Arab Emirates': ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman'],
    'United Kingdom': ['London', 'Manchester', 'Birmingham', 'Leeds'],
    'United States': ['New York', 'Los Angeles', 'Chicago', 'Houston'],
    'Uruguay': ['Montevideo', 'Salto', 'Paysandú'],
    'Uzbekistan': ['Tashkent', 'Samarkand', 'Bukhara'],
    'Vanuatu': ['Port Vila', 'Luganville'],
    'Vatican City': ['Vatican City'],
    'Venezuela': ['Caracas', 'Maracaibo', 'Barquisimeto'],
    'Vietnam': ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Hai Phong'],
    'Yemen': ['Sana\'a', 'Aden', 'Taiz'],
    'Zambia': ['Lusaka', 'Ndola', 'Kitwe'],
    'Zimbabwe': ['Harare', 'Bulawayo', 'Chitungwiza'],
  }

  const itSkillsList = [
    'Windows Server', 'Active Directory', 'VMware', 'Hyper-V', 'Linux',
    'Network Administration', 'Cisco Networking', 'TCP/IP', 'VPN Configuration',
    'Firewall Management', 'Database Administration', 'SQL Server', 'MySQL',
    'Backup & Recovery', 'Disaster Recovery', 'Cloud Services', 'AWS', 'Azure',
    'Microsoft 365', 'Office 365', 'Exchange Server', 'Outlook Administration',
    'SharePoint', 'Troubleshooting', 'Help Desk Support', 'IT Security',
    'Antivirus Management', 'Malware Removal', 'Group Policy', 'DHCP',
    'DNS Configuration', 'WSUS', 'Patch Management', 'Hardware Support',
    'Printer Management', 'Desktop Support', 'User Provisioning', 'Mobile Device Management',
    'PowerShell', 'System Monitoring', 'Performance Tuning', 'Capacity Planning',
    'IT Infrastructure', 'Data Center Management', 'Virtualization', 'Clustering',
    'Load Balancing', 'IT Project Management', 'Change Management', 'Incident Management',
    'Problem Management', 'ITIL', 'Service Desk', 'Knowledge Management'
  ]

  const [redirecting, setRedirecting] = useState(false)

  useEffect(() => {
    const currentUser = localStorage.getItem('currentUser')
    if (!currentUser) {
      router.push('/login')
      return
    }
    const userData = JSON.parse(currentUser)
    if (userData.profileSetupComplete) {
      setRedirecting(true)
      const target = userData.role === 'engineer' ? '/' : '/find-engineers'
      router.push(target)
      return
    }
    setUser(userData)
  }, [router])

  const questions: Array<any> = [
  {
    id: 'dateOfBirth',
    title: t('profile.dateOfBirth', 'What is your date of birth?'),
      subtitle: t('profile.dateOfBirthSubtitle', 'We use this to verify your identity'),
      type: 'dateOfBirth',
      icon: Calendar,
      required: true,
    },
    {
      id: 'location',
      title: t('profile.location', 'Where are you located?'),
      subtitle: t('profile.locationSubtitle', 'Select your country and city'),
      type: 'location',
      icon: Globe2,
      required: true,
    },
  {
    id: 'specialization',
    title: t('profile.specialization', 'What are your IT specializations?'),
    subtitle: t('profile.specializationSubtitle', 'Select all areas where you have expertise (at least one required)'),
    type: 'multiSelect',
    icon: Briefcase,
    options: [
      'Desktop Support',
        'Server Administration',
        'Network Support',
        'Help Desk Support',
        'System Administrator',
        'IT Security',
        'Database Administration',
        'IT Infrastructure',
        'Technical Support',
        'IT Project Management',
        'Other'
      ],
      required: true,
    },
    {
      id: 'experience',
      title: t('profile.experience', 'Years of professional IT experience'),
      subtitle: t('profile.experienceSubtitle', 'How long have you been working in IT?'),
      type: 'select',
      icon: Briefcase,
      options: ['0-1 years', '1-3 years', '3-5 years', '5-10 years', '10+ years'],
      required: true,
    },
    {
      id: 'skills',
      title: t('profile.skills', 'Select your technical IT skills'),
      subtitle: t('profile.skillsSubtitle', 'Add all skills that apply to your expertise'),
      type: 'skills',
      icon: Code,
      required: true,
    },
    {
      id: 'rates',
      title: t('profile.rates', 'Your rates (USD)'),
      subtitle: t('profile.ratesSubtitle', 'Set competitive rates to attract clients'),
      type: 'rates',
      icon: DollarSign,
      required: true,
    },
    {
      id: 'languages',
      title: t('profile.languages', 'Languages and proficiency levels'),
      subtitle: t('profile.languagesSubtitle', 'Add languages you can communicate in'),
      type: 'languages',
      icon: Globe2,
      required: true,
    },
    {
      id: 'contact',
      title: t('profile.contact', 'Contact information'),
      subtitle: t('profile.contactSubtitle', 'Phone number is required, others are optional'),
      type: 'contact',
      icon: CheckCircle2,
      required: true,
    },
    {
      id: 'cv',
      title: t('profile.uploadCV', 'Upload your CV'),
      subtitle: t('profile.uploadCVSubtitle', 'PDF, DOC, or DOCX format (max 10MB)'),
      type: 'file',
      icon: FileText,
      accept: '.pdf,.doc,.docx',
      required: true,
    },
    {
      id: 'profilePicture',
      title: t('profile.uploadPhoto', 'Upload your profile picture'),
      subtitle: t('profile.uploadPhotoSubtitle', 'A professional photo helps build trust'),
      type: 'file',
      icon: Camera,
      accept: 'image/jpeg,image/png',
      required: true,
    },
  ]

  const question = questions[currentQuestion]
  const progress = ((currentQuestion + 1) / questions.length) * 100
  const IconComponent = question.icon

  const handleAnswer = (value: string) => {
    setError('')
    setAnswers((prev) => ({
      ...prev,
      [question.id]: value,
    }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fileType: 'cv' | 'profilePicture') => {
    const file = e.target.files?.[0]
    if (!file) return

    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      setError('File size must be less than 10MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const base64 = event.target?.result as string
      setAnswers((prev) => ({
        ...prev,
        [fileType]: base64,
        [fileType === 'cv' ? 'cvFileName' : 'profilePictureFileName']: file.name,
      }))
      setError('')
    }
    reader.onerror = () => {
      setError('Failed to read file')
    }
    reader.readAsDataURL(file)
  }

  const clearFile = (fileType: 'cv' | 'profilePicture') => {
    setAnswers((prev) => ({
      ...prev,
      [fileType]: '',
      [fileType === 'cv' ? 'cvFileName' : 'profilePictureFileName']: '',
    }))
  }

  const handleAddLanguage = () => {
    if (!languageInput.trim()) {
      setError('Please select a language')
      return
    }

    const isDuplicate = answers.languages.some((l) => l.language.toLowerCase() === languageInput.toLowerCase())
    if (isDuplicate) {
      setError('This language is already added')
      return
    }

    setAnswers((prev) => ({
      ...prev,
      languages: [...prev.languages, { language: languageInput, level: languageLevel }],
    }))
    setLanguageInput('')
    setLanguageLevel('Fluent')
    setLanguageSuggestions([])
    setError('')
  }

  const handleRemoveLanguage = (index: number) => {
    setAnswers((prev) => ({
      ...prev,
      languages: prev.languages.filter((_, i) => i !== index),
    }))
  }

  const handleLanguageSearch = (value: string) => {
    setLanguageInput(value)
    if (value.trim()) {
      const filtered = languageList.filter((lang) =>
        lang.toLowerCase().includes(value.toLowerCase()) &&
        !answers.languages.some((l) => l.language.toLowerCase() === lang.toLowerCase())
      )
      setLanguageSuggestions(filtered.slice(0, 5))
    } else {
      setLanguageSuggestions([])
    }
  }

  const handleSkillSearch = (value: string) => {
    setSkillInput(value)
    if (value.trim()) {
      const filtered = itSkillsList.filter((skill) =>
        skill.toLowerCase().includes(value.toLowerCase()) &&
        !selectedSkills.some((s) => s.toLowerCase() === skill.toLowerCase())
      )
      setSkillSuggestions(filtered.slice(0, 8))
    } else {
      setSkillSuggestions([])
    }
  }

  const handleAddSkill = (skill: string) => {
    if (!selectedSkills.includes(skill)) {
      setSelectedSkills([...selectedSkills, skill])
      setSkillInput('')
      setSkillSuggestions([])
    }
  }

  const handleRemoveSkill = (index: number) => {
    setSelectedSkills(selectedSkills.filter((_, i) => i !== index))
  }

  const handleCitySearch = (value: string) => {
    setCitySearch(value)
    if (answers.country && value.trim()) {
      const cities = countriesAndCities[answers.country] || []
      const filtered = cities.filter((city) =>
        city.toLowerCase().includes(value.toLowerCase())
      )
      setCitySuggestions(filtered.slice(0, 8))
      setShowCityDropdown(true)
    } else {
      setCitySuggestions([])
      setShowCityDropdown(false)
    }
  }

  const handleSelectCity = (city: string) => {
    setAnswers((prev) => ({
      ...prev,
      city: city,
    }))
    setCitySearch('')
    setCitySuggestions([])
    setShowCityDropdown(false)
  }

  const handleNext = () => {
    // Validate current question
    if (question.required) {
      if (question.type === 'multiSelect') {
        if (!answers.specializations || answers.specializations.length === 0) {
          setError('Please select at least one specialization')
          return
        }
      } else if (question.type === 'languages') {
        if (answers.languages.length === 0) {
          setError('Please add at least one language')
          return
        }
      } else if (question.type === 'skills') {
        if (selectedSkills.length === 0) {
          setError('Please add at least one skill')
          return
        }
      } else if (question.type === 'rates') {
        if (!answers.hourlyRate || !answers.halfDayRate || !answers.fullDayRate) {
          setError('Please enter all three rates')
          return
        }
      } else if (question.type === 'dateOfBirth') {
        if (!answers.dateOfBirthDay || !answers.dateOfBirthMonth || !answers.dateOfBirthYear) {
          setError('Please enter your complete date of birth')
          return
        }
        const day = parseInt(answers.dateOfBirthDay)
        const month = parseInt(answers.dateOfBirthMonth)
        const year = parseInt(answers.dateOfBirthYear)
        
        if (day < 1 || day > 31) {
          setError('Day must be between 1 and 31')
          return
        }
        if (month < 1 || month > 12) {
          setError('Month must be between 1 and 12')
          return
        }
        if (year < 1930 || year > new Date().getFullYear()) {
          setError(`Year must be between 1930 and ${new Date().getFullYear()}`)
          return
        }
        if (answers.dateOfBirthYear.length !== 4) {
          setError('Please enter a 4-digit year')
          return
        }
        
        const testDate = new Date(year, month - 1, day)
        if (testDate.getMonth() !== month - 1 || testDate.getDate() !== day) {
          setError('Please enter a valid date')
          return
        }
      } else if (question.type === 'location') {
        if (!answers.country || !answers.city) {
          setError('Please select both country and city')
          return
        }
      } else if (question.type === 'file') {
        if (!answers[question.id as keyof typeof answers]) {
          setError('Please upload the required file')
          return
        }
      } else if (question.type === 'contact') {
        if (!answers.phoneNumber || !answers.phoneCountryCode) {
          setError('Phone number and country code are required')
          return
        }
      } else {
        if (!answers[question.id as keyof typeof answers]) {
          setError('This field is required')
          return
        }
      }
    }

    setIsAnimating(true)
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
      } else {
        handleComplete()
      }
      setIsAnimating(false)
    }, 200)
  }

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setIsAnimating(true)
      setTimeout(() => {
        setCurrentQuestion(currentQuestion - 1)
        setError('')
        setIsAnimating(false)
      }, 200)
    }
  }

  const handleComplete = async () => {
  for (const q of questions) {
    if (q.required) {
      if (q.id === 'specialization') {
        if (!answers.specializations || answers.specializations.length === 0) {
          setCurrentQuestion(questions.indexOf(q))
          setError('Please select at least one specialization')
          return
        }
      } else if (q.type === 'languages') {
        if (answers.languages.length === 0) {
          setCurrentQuestion(questions.indexOf(q))
          setError('Please add at least one language')
          return
        }
      } else if (q.type === 'skills') {
        if (selectedSkills.length === 0) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Please add at least one skill')
            return
          }
        } else if (q.type === 'rates') {
          if (!answers.hourlyRate || !answers.halfDayRate || !answers.fullDayRate) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Please enter all three rates')
            return
          }
        } else if (q.type === 'dateOfBirth') {
          if (!answers.dateOfBirthDay || !answers.dateOfBirthMonth || !answers.dateOfBirthYear) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Please enter your complete date of birth')
            return
          }
          const day = parseInt(answers.dateOfBirthDay)
          const month = parseInt(answers.dateOfBirthMonth)
          const year = parseInt(answers.dateOfBirthYear)
          
          if (day < 1 || day > 31 || month < 1 || month > 12 || year < 1930 || year > new Date().getFullYear() || answers.dateOfBirthYear.length !== 4) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Please enter a valid date of birth')
            return
          }
          
          const testDate = new Date(year, month - 1, day)
          if (testDate.getMonth() !== month - 1 || testDate.getDate() !== day) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Please enter a valid date')
            return
          }
        } else if (q.type === 'file') {
          if (!answers[q.id as keyof typeof answers]) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Please upload the required file')
            return
          }
        } else if (q.type === 'contact') {
          if (!answers.phoneNumber || !answers.phoneCountryCode) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Phone number and country code are required')
            return
          }
        } else if (q.type === 'location') {
          if (!answers.country || !answers.city) {
            setCurrentQuestion(questions.indexOf(q))
            setError('Please select both country and city')
            return
          }
        } else {
          if (!answers[q.id as keyof typeof answers]) {
            setCurrentQuestion(questions.indexOf(q))
            setError('This field is required')
            return
          }
        }
      }
    }

    if (user) {
      const dateOfBirth = `${answers.dateOfBirthYear}-${answers.dateOfBirthMonth.padStart(2, '0')}-${answers.dateOfBirthDay.padStart(2, '0')}`
      
      const updatedUser = {
        ...user,
        dateOfBirth: dateOfBirth,
        specializations: answers.specializations,
        experience: answers.experience,
        skills: selectedSkills,
        hourlyRate: answers.hourlyRate,
        halfDayRate: answers.halfDayRate,
        fullDayRate: answers.fullDayRate,
        languages: answers.languages,
        availability: answers.availability,
        phoneNumber: answers.phoneNumber,
        phoneCountryCode: answers.phoneCountryCode,
        whatsappNumber: answers.whatsappNumber,
        whatsappCountryCode: answers.whatsappCountryCode,
        linkedinUsername: answers.linkedinUsername,
        facebookUsername: answers.facebookUsername,
        cv: answers.cv,
        profilePicture: answers.profilePicture,
        profileSetupComplete: true,
        completedQuestions: 9, // All 9 questions completed
      }
      localStorage.setItem('currentUser', JSON.stringify(updatedUser))
      
      const usersData = localStorage.getItem('users')
      if (usersData) {
        const users = JSON.parse(usersData)
        const userIndex = users.findIndex((u: any) => u.id === user.id)
        if (userIndex !== -1) {
          users[userIndex] = {
            ...users[userIndex],
            dateOfBirth: dateOfBirth,
            specializations: answers.specializations,
            experience: answers.experience,
            skills: selectedSkills,
            hourlyRate: answers.hourlyRate,
            halfDayRate: answers.halfDayRate,
            fullDayRate: answers.fullDayRate,
            languages: answers.languages,
            cv: answers.cv,
            profilePicture: answers.profilePicture,
            cvFileName: answers.cvFileName,
            profilePictureFileName: answers.profilePictureFileName,
            profileSetupComplete: true,
            completedQuestions: 8, // All 8 questions completed
          }
          localStorage.setItem('users', JSON.stringify(users))
        }
      }
      // Fire-and-forget database sync
      fetch('/api/profile/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          email: user.email,
          dateOfBirth: dateOfBirth,
          specializations: answers.specializations,
          experience: answers.experience,
          skills: selectedSkills,
          hourlyRate: answers.hourlyRate,
          halfDayRate: answers.halfDayRate,
          fullDayRate: answers.fullDayRate,
          languages: answers.languages,
          availability: answers.availability,
          cv: answers.cv,
          profilePicture: answers.profilePicture,
        }),
      }).catch(() => {})
      
      // Small delay to ensure localStorage writes are fully committed before navigation
      const targetPath = user.role === 'admin' ? '/admin/dashboard' : '/'
      setTimeout(() => {
        router.push(targetPath)
      }, 300)
    }
  }

  if (redirecting) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-foreground font-medium">Profile setup complete!</p>
          <p className="text-muted-foreground text-sm mt-1">Redirecting to your dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <nav className="w-full border-b border-border px-6 py-4 bg-card/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <img src="/desknet-logo.png" alt="DeskNet" className="h-6 w-auto rounded-sm" />
          </Link>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" />
            <span>Complete your profile to get started</span>
          </div>
          <div className="flex items-center gap-3">
            <LanguageMenu />
          </div>
        </div>
      </nav>

      <div className="flex min-h-[calc(100vh-65px)]">
        {/* Left Sidebar - Progress */}
        <div className="hidden lg:flex w-80 border-r border-border bg-card/30 flex-col p-8">
          <div className="mb-8">
            <h2 className="text-xl font-bold text-foreground mb-2">Profile Setup</h2>
            <p className="text-sm text-muted-foreground">Complete all steps to unlock your profile</p>
          </div>
          
          <div className="space-y-2 flex-1">
            {questions.map((q, index) => {
              const StepIcon = q.icon
              const isCompleted = index < currentQuestion
              const isCurrent = index === currentQuestion
              
              return (
                <div
                  key={q.id}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-300 ${
                    isCurrent 
                      ? 'bg-primary/10 border border-primary/30' 
                      : isCompleted 
                        ? 'bg-accent/10' 
                        : 'opacity-50'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                    isCompleted 
                      ? 'bg-accent text-accent-foreground' 
                      : isCurrent 
                        ? 'bg-primary text-primary-foreground' 
                        : 'bg-secondary text-muted-foreground'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <StepIcon className="h-5 w-5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isCurrent ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {q.title.split('?')[0].replace('Your ', '').replace('Upload your ', '')}
                    </p>
                    <p className="text-xs text-muted-foreground">Step {index + 1}</p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-auto pt-8 border-t border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Progress</span>
              <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Mobile Progress */}
          <div className="lg:hidden p-4 border-b border-border bg-card/30">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Step {currentQuestion + 1} of {questions.length}</span>
              <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
            </div>
            <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Question Content */}
          <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
            <div className={`w-full max-w-2xl transition-all duration-300 ${isAnimating ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}`}>
              {/* Question Header */}
              <div className="mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                  <IconComponent className="h-4 w-4" />
                  Step {currentQuestion + 1}
                </div>
                <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-3">
                  {question.title}
                </h1>
                <p className="text-lg text-muted-foreground">
                  {question.subtitle}
                </p>
              </div>

              {error && (
                <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-xl text-destructive text-sm flex items-center gap-2">
                  <X className="h-4 w-4 flex-shrink-0" />
                  {error}
                </div>
              )}

              {/* Question Content */}
              <div className="bg-card border border-border rounded-2xl p-6 lg:p-8 shadow-lg">
                {question.type === 'multiSelect' ? (
                  <div className="space-y-3">
                    <div className="mb-4 p-4 bg-primary/5 border border-primary/20 rounded-lg">
                      <p className="text-sm text-muted-foreground">
                        {answers.specializations?.length || 0} selected
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {question.options?.map((option) => {
                        const isSelected = answers.specializations?.includes(option) || false
                        return (
                          <button
                            key={option}
                            onClick={() => {
                              setAnswers((prev) => {
                                const current = prev.specializations || []
                                if (isSelected) {
                                  return {
                                    ...prev,
                                    specializations: current.filter((s) => s !== option),
                                  }
                                } else {
                                  return {
                                    ...prev,
                                    specializations: [...current, option],
                                  }
                                }
                              })
                            }}
                            className={`p-4 text-left rounded-xl border-2 transition-all duration-200 hover:scale-[1.02] ${
                              isSelected
                                ? 'border-primary bg-primary/10 shadow-md'
                                : 'border-border bg-card hover:border-primary/50 hover:bg-secondary/50'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                                isSelected
                                  ? 'border-primary bg-primary'
                                  : 'border-muted-foreground'
                              }`}>
                                {isSelected && (
                                  <Check className="h-3 w-3 text-primary-foreground" />
                                )}
                              </div>
                              <span className="text-foreground font-medium">{option}</span>
                            </div>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                ) : question.type === 'select' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {question.options?.map((option) => (
                      <button
                        key={option}
                        onClick={() => handleAnswer(option)}
                        className={`p-4 text-left rounded-xl border-2 transition-all duration-200 hover:scale-[1.02] ${
                          answers[question.id as keyof typeof answers] === option
                            ? 'border-primary bg-primary/10 shadow-md'
                            : 'border-border bg-card hover:border-primary/50 hover:bg-secondary/50'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                            answers[question.id as keyof typeof answers] === option
                              ? 'border-primary bg-primary'
                              : 'border-muted-foreground'
                          }`}>
                            {answers[question.id as keyof typeof answers] === option && (
                              <Check className="h-3 w-3 text-primary-foreground" />
                            )}
                          </div>
                          <span className="text-foreground font-medium">{option}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : question.type === 'dateOfBirth' ? (
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Day</label>
                      <select
                        value={answers.dateOfBirthDay}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, dateOfBirthDay: e.target.value }))}
                        className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground text-lg font-medium text-center appearance-none cursor-pointer"
                      >
                        <option value="">Day</option>
                        {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                          <option key={day} value={String(day).padStart(2, '0')}>{day}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Month</label>
                      <select
                        value={answers.dateOfBirthMonth}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, dateOfBirthMonth: e.target.value }))}
                        className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground text-lg font-medium text-center appearance-none cursor-pointer"
                      >
                        <option value="">Month</option>
                        {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map((month, i) => (
                          <option key={month} value={String(i + 1).padStart(2, '0')}>{month}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Year</label>
                      <select
                        value={answers.dateOfBirthYear}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, dateOfBirthYear: e.target.value }))}
                        className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground text-lg font-medium text-center appearance-none cursor-pointer"
                      >
                        <option value="">Year</option>
                        {Array.from({ length: new Date().getFullYear() - 1930 + 1 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                          <option key={year} value={String(year)}>{year}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ) : question.type === 'location' ? (
                  <div className="space-y-6">
                    {/* Country Selection */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-3">Country *</label>
                      <select
                        value={answers.country}
                        onChange={(e) => {
                          setAnswers((prev) => ({
                            ...prev,
                            country: e.target.value,
                            city: ''
                          }))
                          setCitySearch('')
                        }}
                        className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground text-lg font-medium appearance-none cursor-pointer"
                      >
                        <option value="">Select your country</option>
                        {Object.keys(countriesAndCities).map((country) => (
                          <option key={country} value={country}>{country}</option>
                        ))}
                      </select>
                    </div>

                    {/* City Selection */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-3">City *</label>
                      <div className="relative">
                        <input
                          type="text"
                          value={citySearch || answers.city}
                          onChange={(e) => handleCitySearch(e.target.value)}
                          onFocus={() => {
                            if (answers.country) {
                              setShowCityDropdown(true)
                            }
                          }}
                          placeholder={answers.country ? 'Search and select your city...' : 'Please select a country first'}
                          disabled={!answers.country}
                          className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        {showCityDropdown && answers.country && (
                          <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl z-10 max-h-64 overflow-y-auto">
                            {citySuggestions.length > 0 ? (
                              citySuggestions.map((city) => (
                                <button
                                  key={city}
                                  onClick={() => handleSelectCity(city)}
                                  className="w-full text-left px-4 py-3 hover:bg-secondary text-foreground border-b border-border last:border-b-0 transition-colors"
                                >
                                  {city}
                                </button>
                              ))
                            ) : (
                              <div className="px-4 py-3 text-sm text-muted-foreground">
                                {citySearch ? 'No cities found' : 'Type to search cities'}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : question.type === 'skills' ? (
                  <div className="space-y-6">
                    <div className="relative">
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => handleSkillSearch(e.target.value)}
                        placeholder="Search and add technical skills..."
                        className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
                      />
                      {skillSuggestions.length > 0 && (
                        <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-xl shadow-xl z-10 max-h-64 overflow-y-auto">
                          {skillSuggestions.map((skill) => (
                            <button
                              key={skill}
                              onClick={() => handleAddSkill(skill)}
                              className="w-full text-left px-4 py-3 hover:bg-secondary text-foreground border-b border-border last:border-b-0 transition-colors"
                            >
                              {skill}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {selectedSkills.length > 0 && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-3">Selected skills ({selectedSkills.length}):</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedSkills.map((skill, index) => (
                            <div key={index} className="bg-primary/10 border border-primary/30 px-4 py-2 rounded-full flex items-center gap-2 animate-scale-in">
                              <span className="text-foreground text-sm font-medium">{skill}</span>
                              <button
                                onClick={() => handleRemoveSkill(index)}
                                className="text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="text-sm text-muted-foreground mb-3">Popular skills:</p>
                      <div className="flex flex-wrap gap-2">
                        {itSkillsList.slice(0, 12).filter(s => !selectedSkills.includes(s)).map((skill) => (
                          <button
                            key={skill}
                            onClick={() => handleAddSkill(skill)}
                            className="px-3 py-1.5 bg-secondary text-muted-foreground rounded-full text-sm hover:bg-primary/10 hover:text-foreground transition-all"
                          >
                            + {skill}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : question.type === 'rates' ? (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Hourly rate (USD)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                        <input
                          type="number"
                          value={answers.hourlyRate}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, hourlyRate: e.target.value }))}
                          placeholder="0"
                          className="w-full pl-8 pr-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground text-lg"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">/hour</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Half-day rate (4 hours USD)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                        <input
                          type="number"
                          value={answers.halfDayRate}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, halfDayRate: e.target.value }))}
                          placeholder="0"
                          className="w-full pl-8 pr-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground text-lg"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">/4hrs</span>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-muted-foreground mb-2">Full-day rate (8 hours USD)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                        <input
                          type="number"
                          value={answers.fullDayRate}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, fullDayRate: e.target.value }))}
                          placeholder="0"
                          className="w-full pl-8 pr-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground text-lg"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">/8hrs</span>
                      </div>
                    </div>
                  </div>
                ) : question.type === 'languages' ? (
                  <div className="space-y-6">
                    <input
                      type="text"
                      value={languageInput}
                      onChange={(e) => handleLanguageSearch(e.target.value)}
                      placeholder="Search languages..."
                      className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
                    />

                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-3">Select a language:</p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1">
                        {(languageInput ? languageSuggestions : languageList.slice(0, 18))
                          .filter(lang => !answers.languages.some(l => l.language.toLowerCase() === lang.toLowerCase()))
                          .map((lang) => (
                            <button
                              key={lang}
                              type="button"
                              onClick={() => setLanguageInput(lang)}
                              className={`text-left px-3 py-2 rounded-lg border transition-all text-sm ${
                                languageInput === lang
                                  ? 'border-primary bg-primary/10 text-foreground'
                                  : 'border-border hover:border-primary/50 hover:bg-secondary text-muted-foreground'
                              }`}
                            >
                              {lang}
                            </button>
                          ))}
                      </div>
                    </div>

                    {languageInput && (
                      <div className="border-2 border-primary/30 bg-primary/5 rounded-xl p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-foreground">Selected: <span className="text-primary">{languageInput}</span></p>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-muted-foreground mb-2">Proficiency Level:</label>
                          <select
                            value={languageLevel}
                            onChange={(e) => setLanguageLevel(e.target.value)}
                            className="w-full px-4 py-3 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                          >
                            <option value="">A1</option>
                            <option value="Beginner">A2</option>
                            <option value="Intermediate">B1</option>
                            <option value="Proficient">B2</option>
                            <option value="Fluent">C1</option>
                            <option value="Fluent">C2</option>
                            <option value="Native">Native</option>
                          </select>
                        </div>
                        <button
                          type="button"
                          onClick={handleAddLanguage}
                          className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all"
                        >
                          Add Language
                        </button>
                      </div>
                    )}

                    {answers.languages.length > 0 && (
                      <div>
                        <p className="text-sm font-semibold text-foreground mb-3">Added Languages ({answers.languages.length}):</p>
                        <div className="space-y-2">
                          {answers.languages.map((lang, index) => (
                            <div key={index} className="flex items-center justify-between bg-accent/10 border border-accent/30 p-3 rounded-xl">
                              <div className="flex items-center gap-2">
                                <Globe2 className="h-4 w-4 text-accent" />
                                <span className="text-foreground font-medium">{lang.language}</span>
                                <span className="text-muted-foreground text-sm">• {lang.level}</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveLanguage(index)}
                                className="text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : question.type === 'contact' ? (
                  <div className="space-y-6">
                    {/* Phone Number */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-3">Phone Number *</label>
                      <div className="flex gap-3">
                        <select
                          value={answers.phoneCountryCode}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, phoneCountryCode: e.target.value }))}
                          className="w-24 px-3 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                        >
                          <option value="">Code</option>
                          <option value="+1">+1 (US)</option>
                          <option value="+44">+44 (UK)</option>
                          <option value="+91">+91 (India)</option>
                          <option value="+86">+86 (China)</option>
                          <option value="+81">+81 (Japan)</option>
                          <option value="+33">+33 (France)</option>
                          <option value="+49">+49 (Germany)</option>
                          <option value="+39">+39 (Italy)</option>
                          <option value="+34">+34 (Spain)</option>
                          <option value="+61">+61 (Australia)</option>
                          <option value="+55">+55 (Brazil)</option>
                          <option value="+27">+27 (South Africa)</option>
                          <option value="+966">+966 (Saudi Arabia)</option>
                          <option value="+971">+971 (UAE)</option>
                          <option value="+65">+65 (Singapore)</option>
                          <option value="+60">+60 (Malaysia)</option>
                          <option value="+62">+62 (Indonesia)</option>
                          <option value="+66">+66 (Thailand)</option>
                          <option value="+63">+63 (Philippines)</option>
                          <option value="+84">+84 (Vietnam)</option>
                        </select>
                        <input
                          type="tel"
                          value={answers.phoneNumber}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, phoneNumber: e.target.value }))}
                          placeholder="Enter phone number"
                          className="flex-1 px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>

                    {/* WhatsApp Number */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-3">WhatsApp Number (Optional)</label>
                      <div className="flex gap-3">
                        <select
                          value={answers.whatsappCountryCode}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, whatsappCountryCode: e.target.value }))}
                          className="w-24 px-3 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground"
                        >
                          <option value="">Code</option>
                          <option value="+1">+1 (US)</option>
                          <option value="+44">+44 (UK)</option>
                          <option value="+91">+91 (India)</option>
                          <option value="+86">+86 (China)</option>
                          <option value="+81">+81 (Japan)</option>
                          <option value="+33">+33 (France)</option>
                          <option value="+49">+49 (Germany)</option>
                          <option value="+39">+39 (Italy)</option>
                          <option value="+34">+34 (Spain)</option>
                          <option value="+61">+61 (Australia)</option>
                          <option value="+55">+55 (Brazil)</option>
                          <option value="+27">+27 (South Africa)</option>
                          <option value="+966">+966 (Saudi Arabia)</option>
                          <option value="+971">+971 (UAE)</option>
                          <option value="+65">+65 (Singapore)</option>
                          <option value="+60">+60 (Malaysia)</option>
                          <option value="+62">+62 (Indonesia)</option>
                          <option value="+66">+66 (Thailand)</option>
                          <option value="+63">+63 (Philippines)</option>
                          <option value="+84">+84 (Vietnam)</option>
                        </select>
                        <input
                          type="tel"
                          value={answers.whatsappNumber}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
                          placeholder="Enter WhatsApp number"
                          className="flex-1 px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
                        />
                      </div>
                    </div>

                    {/* LinkedIn Username */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-3">LinkedIn Username (Optional)</label>
                      <input
                        type="text"
                        value={answers.linkedinUsername}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, linkedinUsername: e.target.value }))}
                        placeholder="e.g., john-doe"
                        className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
                      />
                    </div>

                    {/* Facebook Username */}
                    <div>
                      <label className="block text-sm font-medium text-foreground mb-3">Facebook Username (Optional)</label>
                      <input
                        type="text"
                        value={answers.facebookUsername}
                        onChange={(e) => setAnswers((prev) => ({ ...prev, facebookUsername: e.target.value }))}
                        placeholder="e.g., john.doe"
                        className="w-full px-4 py-4 bg-secondary border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>
                ) : question.type === 'file' ? (
                  <div className="space-y-4">
                    {answers[question.id as keyof typeof answers] ? (
                      <div className="border-2 border-accent bg-accent/10 rounded-xl p-8">
                        {question.id === 'profilePicture' ? (
                          <div className="flex flex-col items-center">
                            <div className="relative mb-4">
                              <img
                                src={answers.profilePicture || "/placeholder.svg"}
                                alt="Profile"
                                className="w-32 h-32 rounded-full object-cover border-4 border-background shadow-xl"
                              />
                              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                                <Check className="h-5 w-5 text-accent-foreground" />
                              </div>
                            </div>
                            <p className="text-accent font-semibold mb-4">Profile picture uploaded</p>
                            <button
                              onClick={() => clearFile('profilePicture')}
                              className="text-muted-foreground hover:text-foreground text-sm font-medium transition-colors"
                            >
                              Change picture
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-accent/20 rounded-xl flex items-center justify-center">
                                <FileText className="h-6 w-6 text-accent" />
                              </div>
                              <div>
                                <p className="text-accent font-semibold">CV uploaded</p>
                                <p className="text-sm text-muted-foreground">{answers.cvFileName}</p>
                              </div>
                            </div>
                            <button
                              onClick={() => clearFile('cv')}
                              className="p-2 hover:bg-destructive/10 rounded-lg transition-colors"
                            >
                              <X className="h-5 w-5 text-muted-foreground hover:text-destructive" />
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <label className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:border-primary hover:bg-primary/5 transition-all cursor-pointer block group">
                        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/10 transition-colors">
                          <Upload className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                        </div>
                        <p className="text-foreground font-semibold mb-2">Click to upload</p>
                        <p className="text-sm text-muted-foreground">
                          {question.id === 'cv' ? 'PDF, DOC, or DOCX up to 10MB' : 'JPG or PNG up to 10MB'}
                        </p>
                        <input
                          type="file"
                          accept={question.accept}
                          onChange={(e) => handleFileChange(e, question.id as 'cv' | 'profilePicture')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                ) : null}
              </div>

              {/* Navigation Buttons */}
              <div className="flex gap-4 mt-8">
                <button
                  onClick={handlePrevious}
                  disabled={currentQuestion === 0}
                  className="flex-1 px-6 py-4 border border-border text-foreground rounded-xl font-medium hover:bg-secondary transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <ChevronLeft className="h-5 w-5" />
                  Previous
                </button>
                <button
                  onClick={handleNext}
                  className="flex-1 px-6 py-4 bg-primary text-primary-foreground rounded-xl font-medium hover:bg-primary/90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  {currentQuestion === questions.length - 1 ? 'Complete Setup' : 'Continue'}
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
