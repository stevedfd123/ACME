import React, { useState, useEffect } from 'react';
import { ExtractedData } from '../types';
import { 
  User, 
  FileText, 
  List, 
  Fingerprint, 
  Mail, 
  Download,
  Star,
  Edit3,
  Check,
  RotateCcw
} from 'lucide-react';

interface ResultsViewProps {
  data: ExtractedData;
}

const ResultsView: React.FC<ResultsViewProps> = ({ data }) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'xml'>('preview');
  const [isEditing, setIsEditing] = useState(false);
  const [xmlContent, setXmlContent] = useState('');

  // Function to generate XML from data
  const generateXML = (sourceData: ExtractedData) => {
    const authorGroupsXML = sourceData.affiliations.map((aff, affIndex) => {
      // Find authors belonging to this affiliation
      const groupAuthors = sourceData.authors
        .map((author, index) => ({ ...author, globalSeq: index + 1 }))
        .filter(author => author.affiliationIndices.includes(affIndex));
      
      if (groupAuthors.length === 0) return '';

      return `
    <author-group seq="${affIndex + 1}">
      ${groupAuthors.map(author => `
      <author seq="${author.globalSeq}"${author.orcid ? ` orcid="${author.orcid}"` : ''}>
        <ce:initials>${author.initials}</ce:initials>
        <ce:surname>${author.surname}</ce:surname>
        <ce:given-name>${author.firstName}</ce:given-name>
        ${author.email ? `<ce:e-address type="email">${author.email}</ce:e-address>` : ''}
      </author>`).join('')}
      <affiliation>
        <organization>${aff.text.split(',')[0]}</organization>
        <ce:source-text>${aff.text}</ce:source-text>
        ${aff.city ? `<city>${aff.city}</city>` : ''}
        ${aff.country ? `<country iso-code="${aff.countryCode || ''}"/>` : ''}
      </affiliation>
    </author-group>`;
    }).join('');

    const correspondingAuthors = sourceData.authors.filter(a => a.isCorresponding);
    const correspondenceXML = correspondingAuthors.length > 0 ? correspondingAuthors.map(author => {
       const affIndex = author.affiliationIndices[0];
       const aff = sourceData.affiliations[affIndex];
       
       return `
    <correspondence>
      <person>
        <ce:initials>${author.initials}</ce:initials>
        <ce:surname>${author.surname}</ce:surname>
        <ce:given-name>${author.firstName}</ce:given-name>
      </person>
      ${author.email ? `<ce:e-address>${author.email}</ce:e-address>` : ''}
      ${aff ? `
      <affiliation>
        <organization>${aff.text.split(',')[0]}</organization>
        <ce:source-text>${aff.text}</ce:source-text>
        ${aff.city ? `<city>${aff.city}</city>` : ''}
        ${aff.country ? `<country iso-code="${aff.countryCode || ''}"/>` : ''}
      </affiliation>` : ''}
    </correspondence>`;
    }).join('') : '';

    return `
<bibrecord>
  <item-info>
    <status state="new"/>
    <itemidlist>
      <itemid idtype="ARXIV">${sourceData.arxivId}</itemid>
    </itemidlist>
  </item-info>
  <head>
    <citation-info>
      <citation-type code="ar"/>
      <citation-language xml:lang="ENG"/>
      <abstract-language xml:lang="ENG"/>
    </citation-info>
    <citation-title>
       <titletext xml:lang="ENG" original="y">${sourceData.title}</titletext>
    </citation-title>
${authorGroupsXML}
${correspondenceXML}
    <abstracts>
      <abstract original="y" xml:lang="ENG">
        <ce:para>${sourceData.abstract}</ce:para>
      </abstract>
    </abstracts>
    <source srcid="???"/>
  </head>
  <tail>
    <bibliography refcount="${sourceData.references.length}">
      ${sourceData.references.map((ref, i) => `
      <reference seq="${i + 1}">
        <ref-info/>
        <ref-fulltext>${ref}</ref-fulltext>
        <ce:source-text>${ref}</ce:source-text>
      </reference>`).join('')}
    </bibliography>
  </tail>
</bibrecord>
    `.trim();
  };

  // Update XML content when data changes
  useEffect(() => {
    setXmlContent(generateXML(data));
    setIsEditing(false);
  }, [data]);

  const handleDownload = () => {
    const blob = new Blob([xmlContent], { type: 'text/xml' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ACME_${data.arxivId || 'export'}.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setXmlContent(generateXML(data));
    setIsEditing(false);
  };

  return (
    <div className="h-full flex flex-col bg-white/95 backdrop-blur rounded-xl shadow-[0_0_20px_rgba(0,217,255,0.2)] border border-[#00d9ff]/30 overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/80 flex justify-between items-center">
        <div className="flex space-x-1 bg-slate-200 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('preview')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'preview' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Visual Preview
          </button>
          <button
            onClick={() => setActiveTab('xml')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${activeTab === 'xml' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            ACME XML
          </button>
        </div>
        <div className="flex items-center space-x-2">
           <span className="text-xs font-mono bg-blue-100 text-blue-700 px-2 py-1 rounded border border-blue-200">
             {data.arxivId || "NO ID"}
           </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-grow overflow-y-auto p-6 relative">
        {activeTab === 'preview' ? (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Header Section */}
            <div>
              <h2 className="text-xl font-bold text-slate-900 leading-tight mb-4">{data.title}</h2>
              
              {/* Authors */}
              <div className="flex flex-col space-y-2">
                {data.authors.map((author, idx) => (
                  <div key={idx} className={`flex flex-col p-3 rounded-lg border ${author.isCorresponding ? 'bg-blue-50/50 border-blue-200' : 'bg-slate-50 border-slate-200'}`}>
                    
                    <div className="flex items-center">
                      {author.isCorresponding ? <Star className="w-4 h-4 text-blue-500 mr-2 fill-blue-500" /> : <User className="w-4 h-4 text-slate-400 mr-2" />}
                      <span className="text-sm font-bold text-slate-800 mr-2">
                        {author.surname}, {author.initials} ({author.firstName})
                      </span>
                      
                      {author.affiliationIndices.length > 0 && (
                        <div className="flex space-x-1">
                          {author.affiliationIndices.map(ai => (
                             <span key={ai} className="text-[10px] bg-slate-200 text-slate-600 rounded-full w-4 h-4 flex items-center justify-center">
                              {ai + 1}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Explicit Metadata Display */}
                    <div className="mt-2 ml-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {author.email && (
                        <div className="flex items-center text-xs text-slate-600">
                          <Mail className="w-3 h-3 text-blue-500 mr-2" />
                          <span className="font-mono">{author.email}</span>
                        </div>
                      )}
                      {author.orcid && (
                         <div className="flex items-center text-xs text-slate-600">
                         <Fingerprint className="w-3 h-3 text-green-600 mr-2" />
                         <span className="font-mono">{author.orcid}</span>
                       </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>

              {/* Affiliations */}
              <div className="mt-6 space-y-2">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Affiliations</h3>
                {data.affiliations.map((aff, idx) => (
                  <div key={idx} className="flex items-start text-sm text-slate-600 pl-2">
                     <span className="mt-0.5 min-w-[20px] text-xs font-bold text-slate-400">{idx + 1}.</span>
                     <span className="flex-1">{aff.text} {aff.countryCode && <span className="ml-1 text-xs bg-slate-100 border border-slate-200 px-1 rounded text-slate-500">{aff.countryCode}</span>}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Abstract */}
            <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 shadow-sm">
              <div className="flex items-center text-slate-800 font-semibold mb-3">
                <FileText className="w-4 h-4 mr-2 text-blue-500" />
                Abstract
              </div>
              <p className="text-sm text-slate-600 leading-relaxed text-justify font-serif">
                {data.abstract}
              </p>
            </div>

            {/* References */}
            <div>
               <div className="flex items-center text-slate-800 font-semibold mb-3">
                <List className="w-4 h-4 mr-2 text-blue-500" />
                References ({data.references.length})
              </div>
              <div className="space-y-3 pl-1">
                {data.references.map((ref, idx) => (
                  <div key={idx} className="flex items-start text-xs text-slate-500">
                    <span className="mr-2 min-w-[24px] text-slate-300 font-mono">[{idx + 1}]</span>
                    <p>{ref}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : (
          <div className="relative h-full flex flex-col">
             {isEditing ? (
               <textarea 
                 className="w-full h-full text-xs font-mono text-slate-700 bg-slate-50 p-4 rounded-lg border border-blue-300 focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none resize-none shadow-inner"
                 value={xmlContent}
                 onChange={(e) => setXmlContent(e.target.value)}
                 spellCheck={false}
               />
             ) : (
               <pre className="w-full h-full text-xs font-mono text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-200 overflow-auto whitespace-pre-wrap shadow-inner">
                 {xmlContent}
               </pre>
             )}

             {/* Floating Actions for XML View */}
             <div className="absolute top-4 right-4 flex space-x-2">
               {isEditing ? (
                 <>
                   <button 
                    onClick={() => setIsEditing(false)}
                    className="flex items-center px-3 py-1.5 bg-green-600 text-white rounded shadow hover:bg-green-700 text-xs font-medium"
                   >
                     <Check className="w-3 h-3 mr-1" />
                     Done
                   </button>
                   <button 
                    onClick={handleReset}
                    className="flex items-center px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded shadow hover:bg-slate-50 text-xs font-medium"
                   >
                     <RotateCcw className="w-3 h-3 mr-1" />
                     Reset
                   </button>
                 </>
               ) : (
                 <button 
                  onClick={() => setIsEditing(true)}
                  className="flex items-center px-3 py-1.5 bg-white border border-slate-200 text-slate-600 rounded shadow hover:bg-slate-50 text-xs font-medium"
                 >
                   <Edit3 className="w-3 h-3 mr-1" />
                   Edit XML
                 </button>
               )}
               
               <button 
                 onClick={handleDownload}
                 className="flex items-center px-3 py-1.5 bg-blue-600 text-white rounded shadow hover:bg-blue-700 text-xs font-medium"
               >
                 <Download className="w-3 h-3 mr-1" />
                 Download
               </button>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsView;