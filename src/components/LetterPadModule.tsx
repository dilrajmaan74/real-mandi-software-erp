import React, { useState, useRef, useEffect } from 'react';
import { 
  Printer, 
  Download, 
  FileText, 
  Save, 
  RotateCcw, 
  UserCheck, 
  Building, 
  CheckCircle, 
  Copy, 
  Sparkles, 
  BookOpen,
  Trash2,
  Calendar,
  Hash,
  Eye,
  Edit3,
  MapPin,
  Check,
  FileCheck,
  Minimize2,
  Layout,
  AlignLeft
} from 'lucide-react';
import { toJpeg, toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { FarmerMaster, ARHTIA_FIRMS, LetterPadDocument } from '../types/mandi';

export interface MandiOption {
  id: string;
  name: string;
  punjabiName: string;
  defaultAddress: string;
  footerTag: string;
}

export const MANDI_OPTIONS: MandiOption[] = [
  {
    id: 'kamalpur',
    name: 'Mandi Kamalpur',
    punjabiName: 'ਮੰਡੀ ਕਮਾਲਪੁਰ (Kamalpur)',
    defaultAddress: 'New Grain Market, Kamalpur (Pb.) • ਨਵੀਂ ਦਾਣਾ ਮੰਡੀ, ਕਮਾਲਪੁਰ (ਪੰਜਾਬ)',
    footerTag: 'MANDI KAMALPUR',
  },
  {
    id: 'mehrajwala',
    name: 'Mehrajwala Yard',
    punjabiName: 'ਮਹਿਰਾਜਵਾਲਾ ਯਾਰਡ (Mehrajwala)',
    defaultAddress: 'Grain Yard, Mehrajwala (Pb.) • ਦਾਣਾ ਮੰਡੀ ਖਰੀਦ ਯਾਰਡ, ਮਹਿਰਾਜਵਾਲਾ (ਪੰਜਾਬ)',
    footerTag: 'MEHRAJWALA YARD',
  },
  {
    id: 'kang_khurd',
    name: 'Kang Khurd Mandi',
    punjabiName: 'ਕੰਗ ਖੁਰਦ ਮੰਡੀ (Kang Khurd)',
    defaultAddress: 'New Grain Market, Kang Khurd (Pb.) • ਨਵੀਂ ਦਾਣਾ ਮੰਡੀ, ਕੰਗ ਖੁਰਦ (ਪੰਜਾਬ)',
    footerTag: 'KANG KHURD MANDI',
  },
  {
    id: 'all_mandi',
    name: 'All Mandi (Kamalpur / Mehrajwala / Kang Khurd)',
    punjabiName: 'ਸਮੂਹ ਮੰਡੀਆਂ (ਕਮਾਲਪੁਰ / ਮਹਿਰਾਜਵਾਲਾ / ਕੰਗ ਖੁਰਦ)',
    defaultAddress: 'New Grain Market, Kamalpur / Mehrajwala / Kang Khurd (Pb.)',
    footerTag: 'ALL MANDI KAMALPUR / MEHRAJWALA / KANG KHURD',
  },
  {
    id: 'khanna',
    name: 'Khanna Grain Market',
    punjabiName: 'ਖੰਨਾ ਦਾਣਾ ਮੰਡੀ (Khanna - Asia’s Largest)',
    defaultAddress: 'Asia’s Largest Grain Market, Khanna (Distt. Ludhiana, Pb.) • ਦਾਣਾ ਮੰਡੀ, ਖੰਨਾ',
    footerTag: 'GRAIN MARKET KHANNA',
  },
  {
    id: 'barnala',
    name: 'Barnala Mandi',
    punjabiName: 'ਬਰਨਾਲਾ ਦਾਣਾ ਮੰਡੀ (Barnala)',
    defaultAddress: 'Main Grain Market, Barnala (Pb.) • ਮੁੱਖ ਦਾਣਾ ਮੰਡੀ, ਬਰਨਾਲਾ',
    footerTag: 'GRAIN MARKET BARNALA',
  },
  {
    id: 'moga',
    name: 'Moga Grain Market',
    punjabiName: 'ਮੋਗਾ ਦਾਣਾ ਮੰਡੀ (Moga)',
    defaultAddress: 'Principal Grain Market, GT Road, Moga (Pb.) • ਮੁੱਖ ਦਾਣਾ ਮੰਡੀ, ਮੋਗਾ',
    footerTag: 'GRAIN MARKET MOGA',
  },
  {
    id: 'bhadaur',
    name: 'Bhadaur Yard',
    punjabiName: 'ਭਦੌੜ ਯਾਰਡ (Bhadaur)',
    defaultAddress: 'Sub Yard Grain Market, Bhadaur (Barnala, Pb.) • ਸਬ ਯਾਰਡ, ਭਦੌੜ',
    footerTag: 'SUB YARD BHADAUR',
  },
  {
    id: 'sangrur',
    name: 'Sangrur Mandi',
    punjabiName: 'ਸੰਗਰੂਰ ਦਾਣਾ ਮੰਡੀ (Sangrur)',
    defaultAddress: 'New Grain Market, Sangrur (Pb.) • ਨਵੀਂ ਦਾਣਾ ਮੰਡੀ, ਸੰਗਰੂਰ',
    footerTag: 'GRAIN MARKET SANGRUR',
  },
  {
    id: 'jalandhar',
    name: 'Jalandhar Mandi',
    punjabiName: 'ਜਲੰਧਰ ਦਾਣਾ ਮੰਡੀ (Jalandhar)',
    defaultAddress: 'New Grain Market, Jalandhar (Pb.) • ਨਵੀਂ ਦਾਣਾ ਮੰਡੀ, ਜਲੰਧਰ',
    footerTag: 'GRAIN MARKET JALANDHAR',
  },
  {
    id: 'ludhiana',
    name: 'Ludhiana Mandi',
    punjabiName: 'ਲੁਧਿਆਣਾ ਦਾਣਾ ਮੰਡੀ (Ludhiana)',
    defaultAddress: 'Gill Road Grain Market, Ludhiana (Pb.) • ਦਾਣਾ ਮੰਡੀ, ਲੁਧਿਆਣਾ',
    footerTag: 'GRAIN MARKET LUDHIANA',
  },
  {
    id: 'custom',
    name: 'Custom Other Mandi',
    punjabiName: 'ਹੋਰ ਆਪਣੀ ਮੰਡੀ (Custom Mandi Name...)',
    defaultAddress: 'New Grain Market, Punjab • ਨਵੀਂ ਦਾਣਾ ਮੰਡੀ',
    footerTag: 'GRAIN MARKET',
  },
];

interface LetterPadModuleProps {
  registeredFarmers: FarmerMaster[];
  currentMandi?: string;
  onToast?: (type: 'success' | 'error' | 'info', text: string) => void;
}

export const LetterPadModule: React.FC<LetterPadModuleProps> = ({
  registeredFarmers,
  currentMandi,
  onToast,
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview' | 'history'>('editor');

  // Letter Mode: Typed Letter vs Blank A4 Sheet vs Blank with Ruled Lines
  const [letterMode, setLetterMode] = useState<'typed' | 'blank_plain' | 'blank_lines'>('typed');
  const [blankRefFormat, setBlankRefFormat] = useState<'printed' | 'dots' | 'hidden'>('dots');

  // Mandi Selection State
  const [selectedMandiId, setSelectedMandiId] = useState<string>('all_mandi');
  const [customMandiTitle, setCustomMandiTitle] = useState<string>('');
  const [mandiAddress, setMandiAddress] = useState<string>(
    'New Grain Market, Kamalpur / Mehrajwala / Kang Khurd (Pb.)'
  );
  const [footerMandiText, setFooterMandiText] = useState<string>(
    'ALL MANDI KAMALPUR / MEHRAJWALA / KANG KHURD'
  );

  // Firm 1 and Firm 2 defaults from constants
  const firm1 = ARHTIA_FIRMS[0] || {
    name: 'JAMMU TRADING CO.',
    lic_number: 'JAL/LKH/133',
    mobile: '98147-74651',
    pan_number: 'AROPS7910C',
    proprietor: 'PRO. HIMMAT SINGH',
    address: 'All Mandi (Kamalpur / Mehrajwala / Kang Khurd)',
  };

  const firm2 = ARHTIA_FIRMS[1] || {
    name: 'NEW JAMMU TRADING CO.',
    lic_number: 'JAL/LKH/239',
    mobile: '76966-74561',
    pan_number: 'SBUPS8808D',
    proprietor: 'PRO. PARTNER',
    address: 'All Mandi (Kamalpur / Mehrajwala / Kang Khurd)',
  };

  // Form State
  const [refNo, setRefNo] = useState(() => `JTC/${new Date().getFullYear()}-${(new Date().getFullYear() + 1).toString().slice(-2)}/${Math.floor(100 + Math.random() * 900)}`);
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [firmMode, setFirmMode] = useState<'dual' | 'firm1' | 'firm2'>('dual');
  
  // Custom Firm Overrides
  const [firm1Name, setFirm1Name] = useState(firm1.name);
  const [firm1Lic, setFirm1Lic] = useState(firm1.lic_number);
  const [firm1Pan, setFirm1Pan] = useState(firm1.pan_number);
  const [firm1Mobile, setFirm1Mobile] = useState(firm1.mobile);
  const [firm1Proprietor, setFirm1Proprietor] = useState(firm1.proprietor || 'PRO. HIMMAT SINGH');

  const [firm2Name, setFirm2Name] = useState(firm2.name);
  const [firm2Lic, setFirm2Lic] = useState(firm2.lic_number);
  const [firm2Pan, setFirm2Pan] = useState(firm2.pan_number);
  const [firm2Mobile, setFirm2Mobile] = useState(firm2.mobile);
  const [firm2Proprietor, setFirm2Proprietor] = useState(firm2.proprietor || 'PROPRIETOR / PARTNER');

  // Recipient
  const [recipientTitle, setRecipientTitle] = useState('ਸੇਵਾ ਵਿਖੇ / To,');
  const [recipientName, setRecipientName] = useState('ਸ਼ਾਖਾ ਪ੍ਰਬੰਧਕ ਸਾਹਿਬ (The Branch Manager),');
  const [recipientAddress, setRecipientAddress] = useState('ਸਟੇਟ ਬੈਂਕ ਆਫ ਇੰਡੀਆ (State Bank of India), ਮੁੱਖ ਬ੍ਰਾਂਚ।');

  // Letter Content
  const [subject, setSubject] = useState('ਵਿਸ਼ਾ: ਕਿਸਾਨ ਦੇ ਖੇਤੀਬਾੜੀ ਖਾਤੇ ਅਤੇ ਫਸਲ ਵਿਕਰੀ ਸਬੰਧੀ ਤਸਦੀਕ ਪੱਤਰ।');
  const [salutation, setSalutation] = useState('ਸ਼੍ਰੀ ਮਾਨ ਜੀ (Respected Sir),');
  const [bodyText, setBodyText] = useState(
    `ਉਪਰੋਕਤ ਵਿਸ਼ੇ ਦੇ ਸਬੰਧ ਵਿੱਚ ਬੇਨਤੀ ਹੈ ਕਿ ਸ. ਮਲਕੀਤ ਸਿੰਘ ਪੁੱਤਰ ਸ. ਹਰਨੇਕ ਸਿੰਘ, ਵਾਸੀ ਪਿੰਡ ਭਦੌੜ ਪਿਛਲੇ ਲੰਬੇ ਸਮੇਂ ਤੋਂ ਸਾਡੀ ਆੜ੍ਹਤ ਦੀ ਦੁਕਾਨ 'ਤੇ ਆਪਣੀ ਹਾੜ੍ਹੀ-ਸਾਉਣੀ ਦੀ ਫਸਲ (ਕਣਕ/ਝੋਨਾ) ਨਿਯਮਿਤ ਰੂਪ ਵਿੱਚ ਵੇਚਦੇ ਆ ਰਹੇ ਹਨ।

ਉਹਨਾਂ ਦਾ ਸਾਡੀ ਫਰਮ ਨਾਲ ਲੈਣ-ਦੇਣ ਅਤੇ ਆਮਦਨ ਰਿਕਾਰਡ ਬਿਲਕੁਲ ਸਾਫ਼-ਸੁਥਰਾ ਅਤੇ ਤਸੱਲੀਬਖ਼ਸ਼ ਹੈ। ਇਹ ਪੱਤਰ ਕਿਸਾਨ ਵੱਲੋਂ ਬੈਂਕ ਲਿਮਿਟ / KCC ਨਵਿਆਉਣ ਹਿੱਤ ਉਹਨਾਂ ਦੀ ਪੁਰਜ਼ੋਰ ਬੇਨਤੀ 'ਤੇ ਜਾਰੀ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ।`
  );
  const [closing, setClosing] = useState('ਆਪ ਜੀ ਦੇ ਵਿਸ਼ਵਾਸਪਾਤਰ (Yours Faithfully),');
  const [signatory1Title, setSignatory1Title] = useState('ਵਾਸਤੇ: ਜੰਮੂ ਟਰੇਡਿੰਗ ਕੰਪਨੀ (For Jammu Trading Co.)');
  const [signatory2Title, setSignatory2Title] = useState('ਵਾਸਤੇ: ਨਿਊ ਜੰਮੂ ਟਰੇਡਿੰਗ ਕੰਪਨੀ (For New Jammu Trading Co.)');
  const [showWatermark, setShowWatermark] = useState(true);
  const [notesFooter, setNotesFooter] = useState('');

  // Selected Farmer for Autofill
  const [selectedFarmerId, setSelectedFarmerId] = useState('');

  // Saved Letters History
  const [savedLetters, setSavedLetters] = useState<LetterPadDocument[]>(() => {
    try {
      const saved = localStorage.getItem('kisanmitra_saved_letters');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return [];
  });

  // Handle Mandi Selection Change
  const handleMandiChange = (mandiId: string) => {
    setSelectedMandiId(mandiId);
    const found = MANDI_OPTIONS.find((m) => m.id === mandiId);
    if (found) {
      if (found.id === 'custom') {
        if (!customMandiTitle) {
          setCustomMandiTitle('ਆਪਣੀ ਮੰਡੀ ਦਾ ਨਾਮ');
          setMandiAddress('ਨਵੀਂ ਦਾਣਾ ਮੰਡੀ, ਪੰਜਾਬ • New Grain Market (Pb.)');
          setFooterMandiText('GRAIN MARKET');
        }
      } else {
        setMandiAddress(found.defaultAddress);
        setFooterMandiText(found.footerTag);
        if (onToast) {
          onToast('success', `ਮੰਡੀ ਸਿਲੈਕਟ ਹੋਈ: ${found.punjabiName}`);
        }
      }
    }
  };

  // Handle Custom Mandi Input
  const handleCustomMandiInput = (customName: string) => {
    setCustomMandiTitle(customName);
    const trimmed = customName.trim() || 'ਮੰਡੀ';
    setMandiAddress(`ਨਵੀਂ ਦਾਣਾ ਮੰਡੀ, ${trimmed} (ਪੰਜਾਬ) • New Grain Market, ${trimmed} (Pb.)`);
    setFooterMandiText(`GRAIN MARKET ${trimmed.toUpperCase()}`);
  };

  // Handle Farmer Autofill
  const handleFarmerSelect = (farmerId: string) => {
    setSelectedFarmerId(farmerId);
    if (!farmerId) return;

    const farmer = registeredFarmers.find((f) => f.id === farmerId);
    if (!farmer) return;

    // Auto-switch to typed mode when farmer is chosen
    setLetterMode('typed');

    const fName = farmer.name_pa || farmer.name_en;
    const fFather = farmer.father_husband_name_pa || farmer.father_husband_name_en || 'ਸ. ...';
    const fVillage = farmer.village_pa || farmer.village_en || '...';
    const fMobile = farmer.mobile_number || '';

    setSubject(`ਵਿਸ਼ਾ: ਕਿਸਾਨ ${fName} ਪੁੱਤਰ ${fFather}, ਪਿੰਡ ${fVillage} ਦੇ ਖਾਤੇ ਸੰਬੰਧੀ ਤਸਦੀਕ ਪੱਤਰ।`);
    setBodyText(
      `ਉਪਰੋਕਤ ਵਿਸ਼ੇ ਦੇ ਸਬੰਧ ਵਿੱਚ ਤਸਦੀਕ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ ਕਿਸਾਨ ${fName} ਸਪੁੱਤਰ ${fFather}, ਵਾਸੀ ਪਿੰਡ ${fVillage} (ਮੋਬਾਈਲ: ${fMobile}) ਸਾਡੀ ਆੜ੍ਹਤ ਦੀ ਦੁਕਾਨ 'ਤੇ ਪਿਛਲੇ ਕਈ ਸਾਲਾਂ ਤੋਂ ਨਿਯਮਿਤ ਰੂਪ ਵਿੱਚ ਆਪਣੀ ਫਸਲ (ਕਣਕ/ਝੋਨਾ) ਵੇਚਦੇ ਹਨ।

ਉਹਨਾਂ ਦਾ ਸਾਡੀ ਫਰਮ 'ਤੇ ਖਾਤਾ ਬਿਲਕੁਲ ਸਾਫ਼ ਹੈ ਅਤੇ ਉਹਨਾਂ ਵੱਲ ਸਾਡੀ ਕੋਈ ਵੀ ਦੇਣਦਾਰੀ ਬਕਾਇਆ ਨਹੀਂ ਹੈ। ਇਹ ਸਰਟੀਫਿਕੇਟ ਉਹਨਾਂ ਦੀ ਮੰਗ ਅਨੁਸਾਰ ਸਰਕਾਰੀ/ਬੈਂਕ ਵਰਤੋਂ ਲਈ ਜਾਰੀ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ।`
    );

    if (onToast) {
      onToast('success', `ਕਿਸਾਨ ${fName} ਦਾ ਵੇਰਵਾ ਲੈਟਰ ਪੈਡ ਵਿੱਚ ਭਰਿਆ ਗਿਆ!`);
    }
  };

  // Pre-designed Templates Handler
  const handleApplyTemplate = (templateKey: string) => {
    if (templateKey === 'blank_plain') {
      setLetterMode('blank_plain');
      setBlankRefFormat('dots');
      if (onToast) {
        onToast('info', 'ਬਿਲਕੁਲ ਕੋਰਾ / ਖਾਲੀ A4 ਲੈਟਰ ਪੈਡ ਤਿਆਰ ਹੈ!');
      }
      return;
    }

    if (templateKey === 'blank_lines') {
      setLetterMode('blank_lines');
      setBlankRefFormat('dots');
      if (onToast) {
        onToast('info', 'ਲਾਈਨਾਂ ਵਾਲਾ ਖਾਲੀ A4 ਲੈਟਰ ਪੈਡ ਤਿਆਰ ਹੈ!');
      }
      return;
    }

    setLetterMode('typed');

    if (templateKey === 'bank_kcc') {
      setSubject('ਵਿਸ਼ਾ: ਕਿਸਾਨ ਦੇ ਖੇਤੀਬਾੜੀ ਖਾਤੇ ਅਤੇ ਫਸਲ ਵਿਕਰੀ ਸੰਬੰਧੀ ਤਸਦੀਕ ਪੱਤਰ (KCC ਲਿਮਿਟ)।');
      setRecipientTitle('ਸੇਵਾ ਵਿਖੇ / To,');
      setRecipientName('ਸ਼ਾਖਾ ਪ੍ਰਬੰਧਕ ਸਾਹਿਬ (The Branch Manager),');
      setRecipientAddress('ਸਟੇਟ ਬੈਂਕ ਆਫ ਇੰਡੀਆ / ਪੰਜਾਬ ਨੈਸ਼ਨਲ ਬੈਂਕ, ਸਥਾਨਕ ਬ੍ਰਾਂਚ।');
      setBodyText(
        `ਉਪਰੋਕਤ ਵਿਸ਼ੇ ਦੇ ਸੰਬੰਧ ਵਿੱਚ ਬੇਨਤੀ ਹੈ ਕਿ ਕਿਸਾਨ ਸ੍ਰੀ ............................ ਪੁੱਤਰ ਸ੍ਰੀ ............................, ਵਾਸੀ ਪਿੰਡ ............................ ਸਾਡੀ ਆੜ੍ਹਤ ਦੀ ਫਰਮ ਰਾਹੀਂ ਪਿਛਲੇ ਲੰਬੇ ਸਮੇਂ ਤੋਂ ਆਪਣੀ ਫਸਲ (ਕਣਕ/ਝੋਨਾ) ਦੀ ਵਿਕਰੀ ਕਰ ਰਹੇ ਹਨ।

ਉਹਨਾਂ ਦਾ ਸਾਡੀ ਫਰਮ ਨਾਲ ਲੈਣ-ਦੇਣ ਬਿਲਕੁਲ ਦਰੁਸਤ ਤੇ ਤਸੱਲੀਬਖ਼ਸ਼ ਹੈ। ਉਹਨਾਂ ਦੀ ਸਾਲਾਨਾ ਫਸਲੀ ਆਮਦਨ ਚੰਗੀ ਹੈ ਅਤੇ ਉਹ ਸਮੇਂ ਦੇ ਪਾਬੰਦ ਹਨ। ਇਹ ਤਸਦੀਕ ਪੱਤਰ ਕਿਸਾਨ ਵੱਲੋਂ ਆਪਣੀ ਬੈਂਕ KCC ਲਿਮਿਟ ਬਣਾਉਣ / ਨਵਿਆਉਣ ਹਿੱਤ ਬੇਨਤੀ 'ਤੇ ਜਾਰੀ ਕੀਤਾ ਗਿਆ ਹੈ।`
      );
    } else if (templateKey === 'noc_clearance') {
      setSubject('ਵਿਸ਼ਾ: ਹਿਸਾਬ-ਕਿਤਾਬ ਕਲੀਅਰੈਂਸ ਅਤੇ ਬੇ-ਬਾਕੀ ਸਰਟੀਫਿਕੇਟ (No Dues / Clearance Certificate)।');
      setRecipientTitle('ਜਿਸ ਦੇ ਵੀ ਸਬੰਧਿਤ ਹੋਵੇ / To Whom It May Concern,');
      setRecipientName('ਸਮੂਹ ਸਬੰਧਿਤ ਅਦਾਰੇ / ਬੈਂਕ / ਮਾਰਕੀਟ ਕਮੇਟੀ,');
      setRecipientAddress(mandiAddress);
      setBodyText(
        `ਇਹ ਤਸਦੀਕ ਕੀਤਾ ਜਾਂਦਾ ਹੈ ਕਿ ਕਿਸਾਨ ............................ ਪੁੱਤਰ ............................, ਵਾਸੀ ਪਿੰਡ ............................ ਦਾ ਸਾਡੀ ਫਰਮ ਨਾਲ ਚੱਲਦਾ ਸਮੁੱਚਾ ਹਿਸਾਬ-ਕਿਤਾਬ ਅਤੇ ਖਾਤਾ ਮਿਤੀ .................... ਤੱਕ ਪੂਰੀ ਤਰ੍ਹਾਂ ਨਿਪਟ ਚੁੱਕਾ ਹੈ।

ਕਿਸਾਨ ਵੱਲ ਸਾਡੀ ਕਿਸੇ ਵੀ ਫਰਮ ਦੀ ਕੋਈ ਵੀ ਰਕਮ ਜਾਂ ਬਕਾਇਆ ਦੇਣਦਾਰੀ ਬਾਕੀ ਨਹੀਂ ਹੈ। ਸਾਡੀ ਫਰਮ ਨੂੰ ਇਹਨਾਂ ਦੇ ਕਿਸੇ ਵੀ ਬੈਂਕ ਕਰਜ਼ੇ ਜਾਂ ਹੋਰ ਵਿੱਤੀ ਕੰਮ ਸੰਬੰਧੀ ਕੋਈ ਇਤਰਾਜ਼ ਨਹੀਂ ਹੈ (NOC)।`
      );
    } else if (templateKey === 'sheller_guarantee') {
      setSubject('ਵਿਸ਼ਾ: ਝੋਨਾ (Paddy) ਦੀ ਲਿਫਟਿੰਗ, ਸ਼ੈਲਰ ਡਿਲਿਵਰੀ ਅਤੇ ਬਾਰਦਾਨਾ ਵਾਪਸੀ ਗਾਰੰਟੀ ਪੱਤਰ।');
      setRecipientTitle('ਸੇਵਾ ਵਿਖੇ / To,');
      setRecipientName('ਮੈਨੇਜਰ / ਖਰੀਦ ਅਧਿਕਾਰੀ ਸਾਹਿਬ,');
      setRecipientAddress('ਪਨਗਰੇਨ / ਮਾਰਕਫੈੱਡ / ਪਨਸਪ / ਐਫ.ਸੀ.ਆਈ. / ਰਾਈਸ ਮਿੱਲ ਸ਼ੈਲਰ।');
      setBodyText(
        `ਸਨਿਮਰ ਬੇਨਤੀ ਹੈ ਕਿ ਸਾਡੀ ਫਰਮ ਵੱਲੋਂ ਖਰੀਦ ਸੀਜ਼ਨ ਦੌਰਾਨ ਅਲਾਟ ਕੀਤੇ ਗਏ ਝੋਨੇ ਦੀ ਲਿਫਟਿੰਗ ਨਿਰਧਾਰਿਤ ਸ਼ੈਲਰ ਵਿਖੇ ਨਿਯਮਾਂ ਅਨੁਸਾਰ ਕਰਵਾਈ ਜਾ ਰਹੀ ਹੈ। 

ਅਸੀਂ ਇਹ ਭਰੋਸਾ ਦਿਵਾਉਂਦੇ ਹਾਂ ਕਿ ਨਿਰਧਾਰਿਤ ਮਾਤਰਾ ਵਿੱਚ ਗੱਟੇ ਅਤੇ ਵਜ਼ਨ ਪੂਰਾ ਪਹੁੰਚਾਇਆ ਜਾਵੇਗਾ ਅਤੇ ਬਾਰਦਾਨੇ ਦਾ ਹਿਸਾਬ ਵੀ ਸਰਕਾਰੀ ਨਿਯਮਾਂ ਮੁਤਾਬਕ ਪੂਰਾ ਕੀਤਾ ਜਾਵੇਗਾ। ਕਿਸੇ ਵੀ ਘਾਟ-ਵਾਧ ਦੀ ਜ਼ਿੰਮੇਵਾਰੀ ਸਾਡੀ ਦੋਵੇਂ ਫਰਮਾਂ ਦੀ ਹੋਵੇਗੀ।`
      );
    } else if (templateKey === 'mandi_gatepass') {
      setSubject('ਵਿਸ਼ਾ: ਮੰਡੀ ਗੇਟ ਪਾਸ ਅਤੇ ਫਸਲ ਲਿਜਾਣ ਦੀ ਮਨਜ਼ੂਰੀ ਪੱਤਰ (Mandi Movement Pass)।');
      setRecipientTitle('ਸੇਵਾ ਵਿਖੇ / To,');
      setRecipientName('ਮੰਡੀ ਸੁਪਰਵਾਈਜ਼ਰ / ਇੰਸਪੈਕਟਰ ਸਾਹਿਬ,');
      setRecipientAddress('ਮਾਰਕੀਟ ਕਮੇਟੀ ਗੇਟ ਬੈਰੀਅਰ।');
      setBodyText(
        `ਬੇਨਤੀ ਹੈ ਕਿ ਟਰੱਕ ਨੰਬਰ .................... ਰਾਹੀਂ ਸਾਡੀ ਫਰਮ ਦਾ ਅਨਾਜ (ਕੁੱਲ ............ ਗੱਟੇ / ............ ਕੁਇੰਟਲ) ਨਿਰਧਾਰਿਤ ਗੁਦਾਮ / ਸ਼ੈਲਰ ਵੱਲ ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ। 

ਇਸ ਮਾਲ ਦਾ ਨਿਰੀਖਣ ਕਰਕੇ ਗੇਟ ਪਾਸ ਜਾਰੀ ਕਰਨ ਦੀ ਕ੍ਰਿਪਾਲਤਾ ਕੀਤੀ ਜਾਵੇ ਤਾਂ ਜੋ ਗੱਡੀ ਸਮੇਂ ਸਿਰ ਰਵਾਨਾ ਹੋ ਸਕੇ।`
      );
    }

    if (onToast) {
      onToast('info', 'ਫਾਰਮੈਟ ਸਫਲਤਾਪੂਰਵਕ ਲਾਗੂ ਕੀਤਾ ਗਿਆ!');
    }
  };

  // Window Print
  const handlePrint = () => {
    window.print();
  };

  // High-Resolution 100% Exact A4 PDF Download
  const handleDownloadPdf = async () => {
    if (!printRef.current) return;
    setIsGeneratingPdf(true);

    try {
      const element = printRef.current;
      
      // html-to-image natively supports modern CSS (oklch, lab, CSS variables, web fonts)
      let imgData: string;
      try {
        imgData = await toJpeg(element, {
          quality: 0.98,
          pixelRatio: 2.5,
          backgroundColor: '#ffffff',
          cacheBust: true,
        });
      } catch (err) {
        console.warn('toJpeg fallback to toPng:', err);
        imgData = await toPng(element, {
          pixelRatio: 2,
          backgroundColor: '#ffffff',
        });
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Exact A4 dimensions in mm: 210 x 297
      pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
      const sanitizedRef = refNo.replace(/[/\\?%*:|"<>]/g, '_');
      const filename = letterMode !== 'typed' ? `Blank_Letterhead_${selectedMandiId}.pdf` : `Letter_${sanitizedRef}.pdf`;
      pdf.save(filename);

      if (onToast) {
        onToast('success', `PDF ਸਫਲਤਾਪੂਰਵਕ ਡਾਊਨਲੋਡ ਹੋਈ: ${filename}`);
      }
    } catch (error) {
      console.error('PDF Generation Error:', error);
      if (onToast) {
        onToast('error', 'PDF ਤਿਆਰ ਕਰਨ ਵਿੱਚ ਸਮੱਸਿਆ ਆਈ। ਪ੍ਰਿੰਟ ਵਿੰਡੋ ਰਾਹੀਂ "Save as PDF" ਚੁਣੋ।');
      }
      // Offer window.print as a seamless native fallback
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Save Letter to Local Storage History
  const handleSaveLetter = () => {
    const newDoc: LetterPadDocument = {
      id: `DOC-${Date.now()}`,
      ref_no: refNo,
      date,
      firm_mode: firmMode,
      firm1_name: firm1Name,
      firm1_lic: firm1Lic,
      firm1_pan: firm1Pan,
      firm1_mobile: firm1Mobile,
      firm1_proprietor: firm1Proprietor,
      firm2_name: firm2Name,
      firm2_lic: firm2Lic,
      firm2_pan: firm2Pan,
      firm2_mobile: firm2Mobile,
      firm2_proprietor: firm2Proprietor,
      mandi_address: mandiAddress,
      recipient_title: recipientTitle,
      recipient_name: recipientName,
      recipient_address: recipientAddress,
      subject,
      salutation,
      body_paragraphs: bodyText.split('\n\n').filter((p) => p.trim().length > 0),
      closing,
      signatory1_title: signatory1Title,
      signatory2_title: signatory2Title,
      show_watermark: showWatermark,
      notes_footer: notesFooter,
      selected_mandi_id: selectedMandiId,
      letter_mode: letterMode,
      footer_mandi_text: footerMandiText,
      created_at: new Date().toISOString(),
    };

    const updated = [newDoc, ...savedLetters.filter((item) => item.ref_no !== refNo)];
    setSavedLetters(updated);
    try {
      localStorage.setItem('kisanmitra_saved_letters', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }

    if (onToast) {
      onToast('success', `ਲੈਟਰ ${refNo} ਸਫਲਤਾਪੂਰਵਕ ਸੇਵ ਹੋਇਆ!`);
    }
  };

  // Load a Saved Letter
  const handleLoadLetter = (doc: LetterPadDocument) => {
    setRefNo(doc.ref_no);
    setDate(doc.date);
    setFirmMode(doc.firm_mode);
    setFirm1Name(doc.firm1_name);
    setFirm1Lic(doc.firm1_lic);
    setFirm1Pan(doc.firm1_pan);
    setFirm1Mobile(doc.firm1_mobile);
    setFirm1Proprietor(doc.firm1_proprietor);
    setFirm2Name(doc.firm2_name);
    setFirm2Lic(doc.firm2_lic);
    setFirm2Pan(doc.firm2_pan);
    setFirm2Mobile(doc.firm2_mobile);
    setFirm2Proprietor(doc.firm2_proprietor);
    setMandiAddress(doc.mandi_address);
    setRecipientTitle(doc.recipient_title);
    setRecipientName(doc.recipient_name);
    setRecipientAddress(doc.recipient_address);
    setSubject(doc.subject);
    setSalutation(doc.salutation);
    setBodyText(Array.isArray(doc.body_paragraphs) ? doc.body_paragraphs.join('\n\n') : '');
    setClosing(doc.closing);
    setSignatory1Title(doc.signatory1_title);
    setSignatory2Title(doc.signatory2_title);
    setShowWatermark(doc.show_watermark);
    setNotesFooter(doc.notes_footer || '');
    if (doc.selected_mandi_id) setSelectedMandiId(doc.selected_mandi_id);
    if (doc.footer_mandi_text) setFooterMandiText(doc.footer_mandi_text);
    if (doc.letter_mode) setLetterMode(doc.letter_mode);
    setActiveTab('editor');

    if (onToast) {
      onToast('info', `ਲੈਟਰ ${doc.ref_no} ਲੋਡ ਕੀਤਾ ਗਿਆ।`);
    }
  };

  const handleDeleteSavedLetter = (id: string) => {
    const updated = savedLetters.filter((d) => d.id !== id);
    setSavedLetters(updated);
    try {
      localStorage.setItem('kisanmitra_saved_letters', JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
    if (onToast) {
      onToast('info', 'ਸਾਂਭਿਆ ਲੈਟਰ ਹਟਾਇਆ ਗਿਆ।');
    }
  };

  const generateNewRefNo = () => {
    setRefNo(`JTC/${new Date().getFullYear()}-${(new Date().getFullYear() + 1).toString().slice(-2)}/${Math.floor(100 + Math.random() * 900)}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Exact A4 Portrait Print Styles Injection to eliminate 2nd page spillover */}
      <style dangerouslySetInnerHTML={{ __html: `
        @page {
          size: A4 portrait;
          margin: 6mm 8mm 6mm 8mm;
        }
        @media print {
          html, body {
            width: 210mm !important;
            height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          #letterhead-printable {
            width: 194mm !important;
            max-width: 194mm !important;
            min-height: 284mm !important;
            height: 284mm !important;
            max-height: 284mm !important;
            margin: 0 auto !important;
            padding: 5mm 6mm !important;
            border: none !important;
            box-shadow: none !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
            page-break-before: avoid !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
          }
        }
      `}} />

      {/* Top Banner / Navigation - Hidden in Print */}
      <div className="print:hidden bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white rounded-2xl p-5 sm:p-6 shadow-xl border border-emerald-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-emerald-950">
                ਦੋਵੇਂ ਫਰਮਾਂ ਦਾ ਸਾਂਝਾ ਲੈਟਰ ਪੈਡ (Dual-Firm Letterhead)
              </span>
              <span className="text-xs text-emerald-300 font-mono">ਪਰਫੈਕਟ A4 ਸਾਈਜ਼</span>
              <span className="text-[11px] bg-emerald-800 text-amber-300 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-300" />
                {MANDI_OPTIONS.find((m) => m.id === selectedMandiId)?.name || 'ਮੰਡੀ'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <FileText className="w-6 h-6 text-amber-400" />
              <span>ਮੰਡੀ ਲੈਟਰ ਪੈਡ & ਖਾਲੀ A4 ਸਟੇਸ਼ਨਰੀ ਮੇਕਰ</span>
            </h2>
            <p className="text-xs sm:text-sm text-emerald-200">
              ਫਰਮਾਂ: <strong>{firm1.name}</strong> ਅਤੇ <strong>{firm2.name}</strong> ਲਈ ਅਲੱਗ-ਅਲੱਗ ਮੰਡੀਆਂ ਦੇ ਨਾਮ 'ਤੇ ਟਾਈਪ ਕੀਤੇ ਜਾਂ <strong>ਬਿਲਕੁਲ ਖਾਲੀ A4 ਲੈਟਰ ਪੈਡ</strong> ਪ੍ਰਿੰਟ ਕਰੋ।
            </p>
          </div>

          {/* Action Buttons: Print, PDF, Blank Mode Toggle */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* 1-Click Blank Letterhead Toggle */}
            <button
              type="button"
              onClick={() => {
                if (letterMode === 'blank_plain') {
                  setLetterMode('typed');
                  if (onToast) onToast('info', 'ਟਾਈਪ ਕੀਤੇ ਲੈਟਰ ਮੋਡ ਵਿੱਚ ਬਦਲਿਆ ਗਿਆ');
                } else {
                  setLetterMode('blank_plain');
                  setBlankRefFormat('dots');
                  if (onToast) onToast('success', 'ਬਿਲਕੁਲ ਖਾਲੀ A4 ਲੈਟਰ ਪੈਡ ਲਾਗੂ ਹੋ ਗਿਆ!');
                }
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition cursor-pointer border ${
                letterMode === 'blank_plain'
                  ? 'bg-amber-400 text-emerald-950 border-amber-300 ring-2 ring-amber-300 ring-offset-2 ring-offset-emerald-950'
                  : 'bg-emerald-900/90 text-white border-emerald-700 hover:bg-emerald-800'
              }`}
              title="1-ਕਲਿੱਕ ਨਾਲ ਬਿਲਕੁਲ ਖਾਲੀ ਲੈਟਰ ਪੈਡ ਬਣਾਓ"
            >
              <FileCheck className="w-4 h-4 text-amber-300" />
              <span>{letterMode === 'blank_plain' ? '✓ ਖਾਲੀ A4 ਐਕਟਿਵ ਹੈ' : '📄 ਬਿਲਕੁਲ ਖਾਲੀ A4 ਪੈਡ'}</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-emerald-950 font-bold text-sm shadow-lg transition cursor-pointer"
              title="ਵਿੰਡੋ ਪ੍ਰਿੰਟਰ ਰਾਹੀਂ ਪ੍ਰਿੰਟ ਕਰੋ"
            >
              <Printer className="w-4 h-4" />
              <span>ਪ੍ਰਿੰਟ ਕਰੋ (Print A4)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-emerald-50 active:scale-95 text-emerald-950 font-bold text-sm shadow-lg transition cursor-pointer disabled:opacity-50"
              title="ਪੀ.ਡੀ.ਐਫ. ਫਾਈਲ ਡਾਊਨਲੋਡ ਕਰੋ"
            >
              {isGeneratingPdf ? (
                <>
                  <div className="w-4 h-4 border-2 border-emerald-950 border-t-transparent rounded-full animate-spin" />
                  <span>PDF ਬਣ ਰਹੀ ਹੈ...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-emerald-700" />
                  <span>PDF ਡਾਊਨਲੋਡ</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSaveLetter}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-medium text-xs sm:text-sm transition cursor-pointer"
              title="ਇਸ ਲੈਟਰ ਨੂੰ ਡਰਾਫਟ/ਇਤਿਹਾਸ ਵਿੱਚ ਸਾਂਭੋ"
            >
              <Save className="w-4 h-4 text-emerald-300" />
              <span>ਸੇਵ</span>
            </button>
          </div>
        </div>

        {/* Tab & Format Controls Bar */}
        <div className="mt-5 pt-4 border-t border-emerald-800/80 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'editor'
                  ? 'bg-amber-400 text-emerald-950 shadow'
                  : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>ਐਡੀਟਰ (Controls & Settings)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'preview'
                  ? 'bg-amber-400 text-emerald-950 shadow'
                  : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>ਪ੍ਰੀਵਿਊ ਸ਼ੀਟ (A4 Full View)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'history'
                  ? 'bg-amber-400 text-emerald-950 shadow'
                  : 'bg-emerald-900/60 text-emerald-200 hover:bg-emerald-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>ਸਾਂਭੇ ਹੋਏ ਲੈਟਰ ({savedLetters.length})</span>
            </button>
          </div>

          {/* Quick Mode Indicator */}
          <div className="flex items-center gap-2 bg-emerald-900/80 px-3 py-1 rounded-xl text-xs text-emerald-200 border border-emerald-700/60">
            <span className="font-bold text-amber-300">ਮੌਜੂਦਾ ਮੋਡ:</span>
            <span>
              {letterMode === 'blank_plain'
                ? '📄 ਬਿਲਕੁਲ ਕੋਰਾ A4 ਪੈਡ (Plain Blank)'
                : letterMode === 'blank_lines'
                ? '📝 ਲਾਈਨਾਂ ਵਾਲਾ ਖਾਲੀ ਪੈਡ (Ruled A4)'
                : '✍️ ਟਾਈਪ ਕੀਤਾ ਪੱਤਰ (Typed Letter)'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Left Controls (if in editor mode) & Right Letter Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Controls & Settings (Hidden in Print & Hidden when in preview-only or history tab) */}
        {activeTab === 'editor' && (
          <div className="print:hidden lg:col-span-5 space-y-5">

            {/* 1. MANDI SELECTION CARD (ਮੰਡੀ ਦੀ ਚੋਣ - ਅਲੱਗ ਅਲੱਗ ਮੰਡੀਆਂ ਦੇ ਨਾਮ ਤੋਂ ਲੈਟਰ ਪੈਡ ਕੱਢੋ) */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border-2 border-emerald-600/30 space-y-3.5 bg-gradient-to-br from-white to-emerald-50/30">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-700" />
                  <span>ਮੰਡੀ ਦੀ ਚੋਣ ਕਰੋ (Select Mandi Location)</span>
                </h3>
                <span className="text-[10px] bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded-full">
                  ਅਲੱਗ-ਅਲੱਗ ਮੰਡੀਆਂ
                </span>
              </div>
              <p className="text-xs text-gray-600">
                ਜਿਸ ਮੰਡੀ ਦੇ ਨਾਮ ਤੋਂ ਲੈਟਰ ਪੈਡ ਕੱਢਣਾ ਚਾਹੁੰਦੇ ਹੋ, ਹੇਠਾਂ ਦਿੱਤੀ ਸੂਚੀ ਵਿੱਚੋਂ ਚੁਣੋ:
              </p>

              {/* Mandi Dropdown */}
              <div>
                <select
                  value={selectedMandiId}
                  onChange={(e) => handleMandiChange(e.target.value)}
                  className="w-full rounded-xl border border-emerald-600/50 bg-white px-3 py-2 text-xs font-bold text-gray-900 focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                >
                  {MANDI_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      📍 {opt.punjabiName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quick Select Mandi Chips */}
              <div className="flex flex-wrap gap-1.5 pt-1">
                {MANDI_OPTIONS.slice(0, 7).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleMandiChange(m.id)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                      selectedMandiId === m.id
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'bg-gray-100 hover:bg-emerald-100 text-gray-700'
                    }`}
                  >
                    {m.name.split(' ')[0]}
                  </button>
                ))}
              </div>

              {/* Custom Mandi Input (if Custom selected) */}
              {selectedMandiId === 'custom' && (
                <div className="pt-2 border-t border-emerald-200/60 space-y-2">
                  <label className="block text-xs font-bold text-gray-700">
                    ਆਪਣੀ ਮੰਡੀ ਦਾ ਨਾਮ ਦਰਜ ਕਰੋ (Custom Mandi Name):
                  </label>
                  <input
                    type="text"
                    value={customMandiTitle}
                    onChange={(e) => handleCustomMandiInput(e.target.value)}
                    placeholder="ਜਿਵੇਂ: ਰਾਮਪੁਰਾ ਫੂਲ / ਕੋਟਕਪੂਰਾ / ਨਾਭਾ"
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-xs font-bold text-gray-900 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              {/* Editable Mandi Address Line on Letterhead */}
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  ਲੈਟਰ ਪੈਡ ਉੱਤੇ ਛਪਣ ਵਾਲਾ ਮੰਡੀ ਦਾ ਪਤਾ (Letterhead Address):
                </label>
                <input
                  type="text"
                  value={mandiAddress}
                  onChange={(e) => setMandiAddress(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 px-3 py-1.5 text-xs text-gray-800 focus:ring-2 focus:ring-emerald-500 font-medium"
                />
              </div>
            </div>

            {/* 2. LETTER PAD TYPE SELECTOR (Typed vs Blank A4 vs Ruled) */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <Layout className="w-4 h-4 text-emerald-600" />
                  <span>ਲੈਟਰ ਪੈਡ ਦੀ ਕਿਸਮ (Letter Pad Type)</span>
                </h3>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setLetterMode('blank_plain')}
                  className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    letterMode === 'blank_plain'
                      ? 'bg-amber-50 border-amber-500 text-amber-950 font-bold ring-2 ring-amber-400'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <FileText className="w-5 h-5 text-amber-600" />
                  <span className="text-xs">ਬਿਲਕੁਲ ਕੋਰਾ A4</span>
                  <span className="text-[10px] text-gray-500 font-normal">100% Blank A4</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLetterMode('blank_lines')}
                  className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    letterMode === 'blank_lines'
                      ? 'bg-amber-50 border-amber-500 text-amber-950 font-bold ring-2 ring-amber-400'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <AlignLeft className="w-5 h-5 text-amber-600" />
                  <span className="text-xs">ਲਾਈਨਾਂ ਵਾਲਾ A4</span>
                  <span className="text-[10px] text-gray-500 font-normal">Ruled for Writing</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLetterMode('typed')}
                  className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center justify-center gap-1 ${
                    letterMode === 'typed'
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-950 font-bold ring-2 ring-emerald-500'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Edit3 className="w-5 h-5 text-emerald-700" />
                  <span className="text-xs">ਟਾਈਪ ਕੀਤਾ ਲੈਟਰ</span>
                  <span className="text-[10px] text-gray-500 font-normal">Full Typed Letter</span>
                </button>
              </div>

              {/* Blank Pad Options */}
              {letterMode !== 'typed' && (
                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 space-y-2">
                  <label className="block text-xs font-bold text-amber-950">
                    ਖਾਲੀ ਲੈਟਰ ਪੈਡ ਤੇ ਰੈਫ਼ਰੈਂਸ ਨੰ. ਅਤੇ ਮਿਤੀ ਲਾਈਨ:
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer font-medium ${
                      blankRefFormat === 'dots' ? 'bg-white border-amber-500 text-amber-950 font-bold' : 'bg-transparent border-gray-300 text-gray-700'
                    }`}>
                      <input
                        type="radio"
                        name="refFmt"
                        checked={blankRefFormat === 'dots'}
                        onChange={() => setBlankRefFormat('dots')}
                      />
                      <span>ਖਾਲੀ ਡਾਟਿਡ (..../202...)</span>
                    </label>

                    <label className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer font-medium ${
                      blankRefFormat === 'printed' ? 'bg-white border-amber-500 text-amber-950 font-bold' : 'bg-transparent border-gray-300 text-gray-700'
                    }`}>
                      <input
                        type="radio"
                        name="refFmt"
                        checked={blankRefFormat === 'printed'}
                        onChange={() => setBlankRefFormat('printed')}
                      />
                      <span>ਅੱਜ ਦੀ ਮਿਤੀ ਛਾਪੋ</span>
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* 3. READY TEMPLATES CARD (When in typed mode) */}
            {letterMode === 'typed' && (
              <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    <span>ਤਿਆਰ ਕੀਤੇ ਫਾਰਮੈਟ (Ready Templates)</span>
                  </h3>
                  <span className="text-[11px] text-gray-500 font-medium">ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਭਰੋ</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyTemplate('bank_kcc')}
                    className="p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-300 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-xs text-gray-900">🏦 ਬੈਂਕ KCC ਲਿਮਿਟ</div>
                    <div className="text-[10px] text-gray-500">ਲਿਮਿਟ ਨਵਿਆਉਣ ਤਸਦੀਕ</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyTemplate('noc_clearance')}
                    className="p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-300 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-xs text-gray-900">✅ ਬੇ-ਬਾਕੀ / NOC</div>
                    <div className="text-[10px] text-gray-500">ਸਾਫ ਹਿਸਾਬ ਕਲੀਅਰੈਂਸ</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyTemplate('sheller_guarantee')}
                    className="p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-300 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-xs text-gray-900">🏭 ਸ਼ੈਲਰ ਡਿਲਿਵਰੀ ਗਾਰੰਟੀ</div>
                    <div className="text-[10px] text-gray-500">ਪੈਡੀ ਤੇ ਬਾਰਦਾਨਾ ਵਾਪਸੀ</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleApplyTemplate('mandi_gatepass')}
                    className="p-2.5 rounded-xl border border-gray-200 bg-gray-50 hover:bg-emerald-50 hover:border-emerald-300 text-left transition cursor-pointer"
                  >
                    <div className="font-bold text-xs text-gray-900">🚚 ਗੇਟ ਪਾਸ ਸੂਚਨਾ</div>
                    <div className="text-[10px] text-gray-500">ਮੰਡੀ ਬੈਰੀਅਰ ਰਵਾਨਗੀ</div>
                  </button>
                </div>

                {/* Quick Farmer Autofill */}
                <div className="pt-2 border-t border-gray-100">
                  <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                    <span>ਕਿਸਾਨ ਦਾ ਵੇਰਵਾ ਆਪਣੇ-ਆਪ ਭਰੋ:</span>
                  </label>
                  <select
                    value={selectedFarmerId}
                    onChange={(e) => handleFarmerSelect(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-3 py-1.5 text-xs font-medium focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    <option value="">-- ਕਿਸਾਨ ਚੁਣੋ (Select Farmer) --</option>
                    {registeredFarmers.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name_pa || f.name_en} {f.father_husband_name_pa ? `(ਪੁੱਤਰ ${f.father_husband_name_pa})` : ''} - ਪਿੰਡ {f.village_pa || f.village_en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* 4. FIRM MODE & LETTER DETAILS */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200 space-y-4">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <Building className="w-4 h-4 text-emerald-600" />
                <span>ਫਰਮ ਸੈਟਿੰਗ (Firm & Letterhead Mode)</span>
              </h3>

              {/* Firm Mode Toggle */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  ਲੈਟਰ ਪੈਡ ਉੱਪਰ ਫਰਮਾਂ ਦੀ ਚੋਣ:
                </label>
                <div className="grid grid-cols-3 gap-1.5 p-1 bg-gray-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setFirmMode('dual')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                      firmMode === 'dual'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ਦੋਵੇਂ ਫਰਮਾਂ (ਸਾਂਝਾ)
                  </button>
                  <button
                    type="button"
                    onClick={() => setFirmMode('firm1')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                      firmMode === 'firm1'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ਸਿਰਫ ਫਰਮ 1
                  </button>
                  <button
                    type="button"
                    onClick={() => setFirmMode('firm2')}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold transition cursor-pointer text-center ${
                      firmMode === 'firm2'
                        ? 'bg-emerald-700 text-white shadow-xs'
                        : 'text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    ਸਿਰਫ ਫਰਮ 2
                  </button>
                </div>
              </div>

              {/* Ref No & Date */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-semibold text-gray-700">ਰੈਫਰੈਂਸ ਨੰ. (Ref No):</label>
                    <button
                      type="button"
                      onClick={generateNewRefNo}
                      className="text-[10px] text-emerald-700 hover:underline flex items-center gap-0.5"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      <span>ਨਵਾਂ</span>
                    </button>
                  </div>
                  <input
                    type="text"
                    value={refNo}
                    onChange={(e) => setRefNo(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ਮਿਤੀ (Date):</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Options */}
              <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
                <label className="text-xs font-medium text-gray-700 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showWatermark}
                    onChange={(e) => setShowWatermark(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>ਵਾਟਰਮਾਰਕ ਚਿੰਨ੍ਹ ਦਿਖਾਓ (Show Watermark)</span>
                </label>
              </div>
            </div>

            {/* 5. TYPED LETTER RECIPIENT & BODY (Only when typed mode is on) */}
            {letterMode === 'typed' && (
              <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-gray-200 space-y-4">
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-emerald-600" />
                  <span>ਪੱਤਰ ਸਮੱਗਰੀ (Letter Body & Recipient)</span>
                </h3>

                {/* Recipient */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-gray-700">ਪੱਤਰ ਪ੍ਰਾਪਤਕਰਤਾ (To / Recipient):</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="ਸੇਵਾ ਵਿਖੇ / To"
                      value={recipientTitle}
                      onChange={(e) => setRecipientTitle(e.target.value)}
                      className="rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal focus:ring-2 focus:ring-emerald-500"
                    />
                    <input
                      type="text"
                      placeholder="ਅਹੁਦਾ / ਸ਼ਾਖਾ ਪ੍ਰਬੰਧਕ ਸਾਹਿਬ"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="ਸੰਸਥਾ / ਬੈਂਕ ਦਾ ਨਾਮ ਤੇ ਪਤਾ"
                    value={recipientAddress}
                    onChange={(e) => setRecipientAddress(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Subject */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ਵਿਸ਼ਾ (Subject):</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Salutation */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ਸੰਬੋਧਨ (Salutation):</label>
                  <input
                    type="text"
                    value={salutation}
                    onChange={(e) => setSalutation(e.target.value)}
                    className="w-full rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Body */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    ਮੁੱਖ ਵਿਸ਼ਾ-ਵਸਤੂ (Main Letter Body):
                  </label>
                  <textarea
                    rows={6}
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                    placeholder="ਲੈਟਰ ਵਿੱਚ ਜੋ ਲਿਖਣਾ ਚਾਹੁੰਦੇ ਹੋ ਇੱਥੇ ਲਿਖੋ..."
                    className="w-full rounded-xl border border-gray-300 p-2.5 text-xs font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal leading-relaxed focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[10px] text-gray-500 mt-1">
                    * ਪੈਰਾ ਬਦਲਣ ਲਈ ਦੋ ਵਾਰ Enter ਦਬਾਓ।
                  </p>
                </div>

                {/* Footer Note */}
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">ਹੇਠਲੀ ਨੋਟ ਲਾਈਨ (Footer Note):</label>
                  <input
                    type="text"
                    value={notesFooter}
                    onChange={(e) => setNotesFooter(e.target.value)}
                    placeholder="ਕੋਈ ਵਾਧੂ ਨੋਟ ਜਾਂ ਹਦਾਇਤ (ਮਰਜ਼ੀ ਮੁਤਾਬਕ, ਖਾਲੀ ਰੱਖ ਸਕਦੇ ਹੋ)..."
                    className="w-full rounded-xl border border-gray-300 px-2.5 py-1.5 text-xs font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

          </div>
        )}

        {/* RIGHT COLUMN: Printable Letterhead Preview Sheet (Full width in preview mode or print) */}
        <div className={`w-full ${activeTab === 'editor' ? 'lg:col-span-7' : 'lg:col-span-12'}`}>
          
          {/* Printable Letterhead Paper Canvas */}
          <div className="bg-gray-200 print:bg-white p-2 sm:p-4 md:p-6 rounded-2xl print:p-0 print:m-0 flex justify-center">
            
            {/* The Actual A4 Sheet (210mm x 297mm Standard Aspect Ratio) */}
            <div
              id="letterhead-printable"
              ref={printRef}
              className="bg-white text-gray-900 w-full max-w-[210mm] min-h-[297mm] shadow-2xl print:shadow-none p-6 sm:p-10 md:p-12 relative flex flex-col justify-between border border-gray-300 print:border-none print:w-full print:max-w-none print:min-h-0 print:p-8 font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif]"
            >
              {/* Optional Subtle Background Watermark */}
              {showWatermark && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-[0.035] overflow-hidden">
                  <div className="text-center transform -rotate-12">
                    <span className="text-9xl font-black block tracking-widest text-emerald-950">
                      ੴ
                    </span>
                    <span className="text-5xl font-black block tracking-widest text-emerald-950 uppercase mt-4">
                      JAMMU TRADING CO.
                    </span>
                    <span className="text-2xl font-bold block text-emerald-950 mt-1">
                      COMMISSION AGENTS
                    </span>
                  </div>
                </div>
              )}

              {/* ===================== LETTERHEAD TOP SECTION ===================== */}
              <div className="relative z-10 space-y-3.5">
                
                {/* 1. Religious Inscription Top Center */}
                <div className="text-center border-b border-emerald-900/20 pb-2">
                  <span className="text-xs sm:text-sm font-bold tracking-widest text-emerald-900">
                    ॥ ੴ ਸ੍ਰੀ ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫ਼ਤਹਿ ॥
                  </span>
                </div>

                {/* 2. Dual Firm Header Layout */}
                {firmMode === 'dual' && (
                  <div className="grid grid-cols-12 gap-2 sm:gap-4 items-center pb-3 border-b-2 border-emerald-900">
                    {/* Left: Firm 1 (JAMMU TRADING CO.) */}
                    <div className="col-span-5 text-left space-y-0.5">
                      <div className="text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Commission Agent (ਕਮਿਸ਼ਨ ਏਜੰਟ)
                      </div>
                      <h1 className="text-lg sm:text-xl md:text-2xl font-black tracking-tight text-emerald-950 leading-tight">
                        {firm1Name}
                      </h1>
                      <div className="text-xs font-bold text-emerald-900">
                        ਜੰਮੂ ਟਰੇਡਿੰਗ ਕੰਪਨੀ
                      </div>
                      <div className="text-[10px] text-gray-700 font-medium pt-1 space-y-0.5">
                        <div>
                          ਲਾਈਸੰਸ ਨੰ: <strong className="font-mono">{firm1Lic}</strong>
                        </div>
                        <div>
                          PAN: <strong className="font-mono">{firm1Pan}</strong>
                        </div>
                        <div>
                          ਮੋਬਾਈਲ: <strong className="font-mono">{firm1Mobile}</strong>
                        </div>
                        <div className="text-[9px] text-gray-600 italic">
                          {firm1Proprietor}
                        </div>
                      </div>
                    </div>

                    {/* Center: Mandi Emblem / Logo */}
                    <div className="col-span-2 flex flex-col items-center justify-center text-center px-1">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full border-2 border-amber-600 bg-amber-50 flex items-center justify-center shadow-xs">
                        <span className="text-2xl sm:text-3xl text-emerald-900 font-bold">ੴ</span>
                      </div>
                      <span className="text-[9px] font-bold text-emerald-950 mt-1 uppercase tracking-tighter">
                        ਆੜ੍ਹਤੀਆ
                      </span>
                    </div>

                    {/* Right: Firm 2 (NEW JAMMU TRADING CO.) */}
                    <div className="col-span-5 text-right space-y-0.5">
                      <div className="text-[10px] sm:text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Commission Agent (ਕਮਿਸ਼ਨ ਏਜੰਟ)
                      </div>
                      <h1 className="text-lg sm:text-xl md:text-2xl font-black tracking-tight text-emerald-950 leading-tight">
                        {firm2Name}
                      </h1>
                      <div className="text-xs font-bold text-emerald-900">
                        ਨਿਊ ਜੰਮੂ ਟਰੇਡਿੰਗ ਕੰਪਨੀ
                      </div>
                      <div className="text-[10px] text-gray-700 font-medium pt-1 space-y-0.5">
                        <div>
                          ਲਾਈਸੰਸ ਨੰ: <strong className="font-mono">{firm2Lic}</strong>
                        </div>
                        <div>
                          PAN: <strong className="font-mono">{firm2Pan}</strong>
                        </div>
                        <div>
                          ਮੋਬਾਈਲ: <strong className="font-mono">{firm2Mobile}</strong>
                        </div>
                        <div className="text-[9px] text-gray-600 italic">
                          {firm2Proprietor}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Single Firm 1 Layout */}
                {firmMode === 'firm1' && (
                  <div className="text-center pb-3 border-b-2 border-emerald-900 space-y-1">
                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-widest">
                      Mandi Commission Agent & Grain Dealers
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-950">
                      {firm1Name}
                    </h1>
                    <div className="text-sm font-bold text-emerald-900">ਜੰਮੂ ਟਰੇਡਿੰਗ ਕੰਪਨੀ</div>
                    <div className="flex items-center justify-center gap-4 text-xs text-gray-700 pt-1 font-medium flex-wrap">
                      <span>ਲਾਈਸੰਸ ਨੰ: <strong>{firm1Lic}</strong></span>
                      <span>•</span>
                      <span>PAN: <strong>{firm1Pan}</strong></span>
                      <span>•</span>
                      <span>ਮੋਬਾਈਲ: <strong>{firm1Mobile}</strong></span>
                    </div>
                  </div>
                )}

                {/* Single Firm 2 Layout */}
                {firmMode === 'firm2' && (
                  <div className="text-center pb-3 border-b-2 border-emerald-900 space-y-1">
                    <div className="text-xs font-semibold text-gray-600 uppercase tracking-widest">
                      Mandi Commission Agent & Grain Dealers
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-emerald-950">
                      {firm2Name}
                    </h1>
                    <div className="text-sm font-bold text-emerald-900">ਨਿਊ ਜੰਮੂ ਟਰੇਡਿੰਗ ਕੰਪਨੀ</div>
                    <div className="flex items-center justify-center gap-4 text-xs text-gray-700 pt-1 font-medium flex-wrap">
                      <span>ਲਾਈਸੰਸ ਨੰ: <strong>{firm2Lic}</strong></span>
                      <span>•</span>
                      <span>PAN: <strong>{firm2Pan}</strong></span>
                      <span>•</span>
                      <span>ਮੋਬਾਈਲ: <strong>{firm2Mobile}</strong></span>
                    </div>
                  </div>
                )}

                {/* Dynamic Selected Mandi Address Banner */}
                <div className="text-center bg-emerald-50/90 py-1.5 px-3 border border-emerald-300 rounded-lg shadow-2xs">
                  <p className="text-[11px] sm:text-xs font-bold text-emerald-950 tracking-wide flex items-center justify-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-700 flex-shrink-0" />
                    <span>{mandiAddress}</span>
                  </p>
                </div>

                {/* Reference Number & Date Line */}
                <div className="flex items-center justify-between text-xs sm:text-sm font-semibold text-gray-800 pt-2 border-b border-gray-200 pb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-600">ਰੈਫ਼ਰੈਂਸ ਨੰ. / Ref No:</span>
                    <span className="font-mono font-bold text-emerald-950 underline decoration-dotted">
                      {letterMode !== 'typed' && blankRefFormat === 'dots'
                        ? '....................................................'
                        : refNo}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-600">ਮਿਤੀ / Date:</span>
                    <span className="font-bold text-gray-950 font-mono">
                      {letterMode !== 'typed' && blankRefFormat === 'dots'
                        ? '......../......../202...'
                        : date.split('-').reverse().join('/')}
                    </span>
                  </div>
                </div>

              </div>

              {/* ===================== LETTER CENTER BODY SECTION ===================== */}
              {letterMode === 'typed' ? (
                /* TYPED LETTER MODE - Clean normal Arial-style text in any language */
                <div className="relative z-10 pt-4 space-y-4 flex-1 font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal text-gray-900">
                  {/* Recipient Details */}
                  <div className="text-xs sm:text-sm leading-relaxed space-y-0.5 font-normal">
                    <div>{recipientTitle}</div>
                    <div>{recipientName}</div>
                    <div>{recipientAddress}</div>
                  </div>

                  {/* Subject Line */}
                  {subject && (
                    <div className="text-xs sm:text-sm leading-relaxed font-normal text-gray-900">
                      {subject}
                    </div>
                  )}

                  {/* Salutation */}
                  {salutation && (
                    <div className="text-xs sm:text-sm leading-relaxed font-normal text-gray-900">
                      {salutation}
                    </div>
                  )}

                  {/* Main Paragraphs */}
                  <div className="text-xs sm:text-sm leading-relaxed font-normal text-gray-900 whitespace-pre-line">
                    {bodyText}
                  </div>

                  {/* Closing */}
                  <div className="pt-3 text-xs sm:text-sm leading-relaxed font-normal text-gray-900">
                    {closing}
                  </div>
                </div>
              ) : letterMode === 'blank_lines' ? (
                /* BLANK WITH HANDWRITING RULED LINES */
                <div className="relative z-10 pt-6 pb-4 flex-1 flex flex-col justify-between space-y-6">
                  {Array.from({ length: 14 }).map((_, idx) => (
                    <div key={idx} className="border-b border-gray-300/80 w-full h-0" />
                  ))}
                </div>
              ) : (
                /* 100% PERFECT BLANK A4 PAPER CANVAS */
                <div className="relative z-10 flex-1 flex flex-col justify-center items-center py-20 select-none print:py-0">
                  <div className="print:hidden border-2 border-dashed border-gray-300/80 bg-gray-50/70 rounded-2xl p-6 text-center max-w-md shadow-2xs">
                    <FileText className="w-8 h-8 text-emerald-800/50 mx-auto mb-2" />
                    <p className="text-xs font-bold text-emerald-950">
                      ਬਿਲਕੁਲ ਖਾਲੀ A4 ਲੈਟਰ ਪੈਡ (100% Blank A4 Sheet)
                    </p>
                    <p className="text-[11px] text-gray-500 mt-1 leading-relaxed">
                      ਪ੍ਰਿੰਟ ਜਾਂ PDF ਵਿੱਚ ਇਹ ਵਿਚਕਾਰਲੀ ਥਾਂ ਬਿਲਕੁਲ ਕੋਰੀ (Blank) ਰਹੇਗੀ। ਤੁਸੀਂ ਸਿਰਫ ਹੈੱਡਰ ਅਤੇ ਦਸਤਖ਼ਤਾਂ ਵਾਲਾ ਪੱਕਾ ਲੈਟਰ ਪੈਡ ਪ੍ਰਿੰਟ ਕਰਕੇ ਬਾਅਦ 'ਚ ਹੱਥ ਨਾਲ ਲਿਖ ਸਕਦੇ ਹੋ ਜਾਂ ਪ੍ਰਿੰਟਰ ਵਿੱਚ ਪਾ ਸਕਦੇ ਹੋ।
                    </p>
                  </div>
                </div>
              )}

              {/* ===================== SIGNATORY & FOOTER SECTION ===================== */}
              <div className="relative z-10 pt-10 sm:pt-14 space-y-5">
                
                {/* Signatures: Dual Firm Signatures Side by Side */}
                {firmMode === 'dual' ? (
                  <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-200">
                    {/* Jammu Trading Co Signature */}
                    <div className="text-left space-y-1">
                      <div className="text-[11px] sm:text-xs font-bold text-emerald-950">
                        {signatory1Title}
                      </div>
                      <div className="h-14 flex items-end">
                        <div className="border-b border-dashed border-gray-400 w-44 pb-1 text-[10px] text-gray-400 italic">
                          (ਅਧਿਕਾਰਤ ਦਸਤਖ਼ਤ / ਮੋਹਰ)
                        </div>
                      </div>
                      <div className="text-xs font-bold text-gray-900">
                        {firm1Proprietor}
                      </div>
                      <div className="text-[10px] text-gray-600 font-mono">
                        ਲਾਈਸੰਸ: {firm1Lic}
                      </div>
                    </div>

                    {/* New Jammu Trading Co Signature */}
                    <div className="text-right space-y-1 flex flex-col items-end">
                      <div className="text-[11px] sm:text-xs font-bold text-emerald-950">
                        {signatory2Title}
                      </div>
                      <div className="h-14 flex items-end justify-end">
                        <div className="border-b border-dashed border-gray-400 w-44 pb-1 text-[10px] text-gray-400 italic text-right">
                          (ਅਧਿਕਾਰਤ ਦਸਤਖ਼ਤ / ਮੋਹਰ)
                        </div>
                      </div>
                      <div className="text-xs font-bold text-gray-900">
                        {firm2Proprietor}
                      </div>
                      <div className="text-[10px] text-gray-600 font-mono">
                        ਲਾਈਸੰਸ: {firm2Lic}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Single Firm Signature */
                  <div className="flex justify-end pt-4 border-t border-gray-200">
                    <div className="text-right space-y-1">
                      <div className="text-xs sm:text-sm font-bold text-emerald-950">
                        {firmMode === 'firm1' ? signatory1Title : signatory2Title}
                      </div>
                      <div className="h-14 flex items-end justify-end">
                        <div className="border-b border-dashed border-gray-400 w-48 pb-1 text-[10px] text-gray-400 italic">
                          (ਅਧਿਕਾਰਤ ਦਸਤਖ਼ਤ / ਮੋਹਰ)
                        </div>
                      </div>
                      <div className="text-xs font-bold text-gray-900">
                        {firmMode === 'firm1' ? firm1Proprietor : firm2Proprietor}
                      </div>
                      <div className="text-[10px] text-gray-600 font-mono">
                        ਲਾਈਸੰਸ: {firmMode === 'firm1' ? firm1Lic : firm2Lic}
                      </div>
                    </div>
                  </div>
                )}

                {/* Optional Custom Footer Note (Only if specifically entered by user) */}
                {notesFooter.trim().length > 0 && (
                  <div className="pt-2 text-center">
                    <div className="text-[11px] text-gray-800 font-[Arial,'Noto_Sans_Gurmukhi','Noto_Sans_Devanagari',sans-serif] font-normal">
                      {notesFooter}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        </div>

      </div>

      {/* SAVED LETTERS / DRAFTS SECTION */}
      {activeTab === 'history' && (
        <div className="print:hidden bg-white rounded-2xl p-6 shadow-sm border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-700" />
                <span>ਸਾਂਭੇ ਹੋਏ ਲੈਟਰਾਂ ਦਾ ਰਿਕਾਰਡ (Saved Letters History)</span>
              </h3>
              <p className="text-xs text-gray-500">
                ਪਹਿਲਾਂ ਤਿਆਰ ਕੀਤੇ ਗਏ ਪੱਤਰਾਂ ਨੂੰ ਦੁਬਾਰਾ ਦੇਖੋ, ਐਡਿਟ ਕਰੋ ਜਾਂ ਪ੍ਰਿੰਟ/PDF ਕਰੋ।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-800 text-white font-bold text-xs hover:bg-emerald-700 transition"
            >
              + ਨਵਾਂ ਲੈਟਰ ਲਿਖੋ
            </button>
          </div>

          {savedLetters.length === 0 ? (
            <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-xl space-y-3">
              <FileText className="w-10 h-10 text-gray-300 mx-auto" />
              <p className="text-sm font-semibold text-gray-600">ਅਜੇ ਕੋਈ ਲੈਟਰ ਸੇਵ ਨਹੀਂ ਕੀਤਾ ਗਿਆ।</p>
              <p className="text-xs text-gray-400">
                ਲੈਟਰ ਤਿਆਰ ਕਰਨ ਤੋਂ ਬਾਅਦ "ਸੇਵ" ਬਟਨ ਦਬਾਓ।
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                    <th className="py-2.5 px-3">ਰੈਫਰੈਂਸ ਨੰ.</th>
                    <th className="py-2.5 px-3">ਮਿਤੀ</th>
                    <th className="py-2.5 px-3">ਕਿਸਮ</th>
                    <th className="py-2.5 px-3">ਮੰਡੀ</th>
                    <th className="py-2.5 px-3">ਵਿਸ਼ਾ</th>
                    <th className="py-2.5 px-3 text-right">ਐਕਸ਼ਨ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {savedLetters.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-950">
                        {doc.ref_no}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600">
                        {doc.date}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-900">
                          {doc.letter_mode === 'blank_plain'
                            ? 'ਖਾਲੀ A4'
                            : doc.letter_mode === 'blank_lines'
                            ? 'ਲਾਈਨਾਂ ਵਾਲਾ'
                            : 'ਟਾਈਪ ਲੈਟਰ'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-700 font-medium">
                        {doc.mandi_address?.split('•')[0] || doc.mandi_address}
                      </td>
                      <td className="py-2.5 px-3 text-gray-800 truncate max-w-xs font-medium">
                        {doc.subject || '(ਕੋਰਾ ਲੈਟਰ ਪੈਡ)'}
                      </td>
                      <td className="py-2.5 px-3 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleLoadLetter(doc)}
                          className="px-2.5 py-1 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-900 font-bold text-[11px] transition"
                        >
                          ਲੋਡ ਕਰੋ
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSavedLetter(doc.id)}
                          className="p-1 rounded text-red-500 hover:bg-red-50 transition"
                          title="ਹਟਾਓ"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
};
