"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const exportTemplates = [
  {
    id: "executive",
    name: "Executive Summary",
    description: "High-level overview for stakeholders",
    icon: "📊",
    format: "PDF",
  },
  {
    id: "detailed",
    name: "Detailed Report",
    description: "Complete analysis with all data points",
    icon: "📄",
    format: "DOCX",
  },
  {
    id: "presentation",
    name: "Presentation Slides",
    description: "Ready-to-present PowerPoint format",
    icon: "🎨",
    format: "PPTX",
  },
  {
    id: "spreadsheet",
    name: "Data Spreadsheet",
    description: "Raw data for further analysis",
    icon: "📈",
    format: "XLSX",
  },
  {
    id: "infographic",
    name: "Visual Infographic",
    description: "Eye-catching visual summary",
    icon: "🎯",
    format: "PNG",
  },
];

export function ExportTemplates() {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const handleExport = async (templateId: string) => {
    setSelectedTemplate(templateId);
    setExporting(true);

    // Simulate export
    setTimeout(() => {
      setExporting(false);
      alert(`Exporting with ${templateId} template...`);
    }, 2000);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <span>📤</span>
        <span>Export Templates</span>
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {exportTemplates.map((template) => (
          <motion.div
            key={template.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleExport(template.id)}
            className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
              selectedTemplate === template.id
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                : "border-gray-200 dark:border-gray-700 hover:border-blue-300"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="text-3xl">{template.icon}</div>
              <div className="flex-1">
                <h4 className="font-semibold mb-1">{template.name}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {template.description}
                </p>
                <span className="inline-block text-xs px-2 py-1 bg-gray-200 dark:bg-gray-700 rounded">
                  {template.format}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {selectedTemplate && (
        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-center">
            {exporting ? "⏳ Preparing export..." : "✓ Template selected. Click to export again."}
          </p>
        </div>
      )}
    </div>
  );
}
