import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { supabase } from '../lib/supabase';
import { Sale, formatDate } from '../types';

const formatCurrencyPDF = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(amount).replace(/\s/g, ' ') + ' GNF';
};

export const generateSalePDF = async (sale: Sale) => {
  const [itemsRes, companyRes] = await Promise.all([
    supabase.from('sale_items').select('*, products(nom)').eq('sale_id', sale.id),
    supabase.from('companies').select('*').eq('id', sale.company_id).single(),
  ]);

  const items = itemsRes.data || [];
  const company = companyRes.data;
  const settings = company;

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;

  doc.setDrawColor(59, 130, 246);
  doc.setLineWidth(0.5);
  doc.line(margin, 10, pageWidth - margin, 10);

  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text(company?.nom_entreprise || 'GESTION STOCK PRO', margin, 22);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(60, 60, 60);
  let headerY = 28;
  if (company?.adresse) {
    doc.text(company.adresse, margin, headerY);
    headerY += 5;
  }
  if (company?.telephone) {
    doc.text(`Tél: ${company.telephone}`, margin, headerY);
    headerY += 5;
  }
  if (company?.email) {
    doc.text(company.email, margin, headerY);
  }
  doc.setTextColor(0, 0, 0);

  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(59, 130, 246);
  doc.text(`FACTURE ${sale.numero_facture}`, pageWidth - margin, 22, { align: 'right' });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text(`Date: ${formatDate(sale.created_at)}`, pageWidth - margin, 28, { align: 'right' });

  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(margin, 38, pageWidth - margin, 38);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('FACTURÉ À:', margin, 48);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  let clientY = 55;
  if (sale.customers) {
    doc.text(sale.customers.nom, margin, clientY);
    clientY += 5;
    if (sale.customers.adresse) {
      doc.text(sale.customers.adresse, margin, clientY);
      clientY += 5;
    }
    if (sale.customers.telephone) {
      doc.text(`Tél: ${sale.customers.telephone}`, margin, clientY);
      clientY += 5;
    }
    if (sale.customers.email) {
      doc.text(sale.customers.email, margin, clientY);
    }
  }

  const tableData = items.map(item => [
    item.products?.nom || '',
    { content: item.quantite.toString(), styles: { halign: 'center' } },
    { content: formatCurrencyPDF(item.prix_unitaire), styles: { halign: 'right' } },
    { content: formatCurrencyPDF(item.quantite * item.prix_unitaire), styles: { halign: 'right' } },
  ]);

  autoTable(doc, {
    startY: clientY + 13,
    head: [['Produit', 'Qté', 'Prix unitaire', 'Total']],
    body: tableData,
    theme: 'striped',
    headStyles: {
      fillColor: [59, 130, 246],
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: 'bold',
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 80 },
      1: { cellWidth: 25, halign: 'center' },
      2: { cellWidth: 40, halign: 'right' },
      3: { cellWidth: 40, halign: 'right' },
    },
    styles: {
      fontSize: 9,
      cellPadding: 4,
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
    margin: { left: margin, right: margin },
  });

  const finalY = (doc as any).lastAutoTable.finalY || 68;

  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.3);
  doc.line(pageWidth - 95, finalY + 8, pageWidth - margin, finalY + 8);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('Total:', pageWidth - 95, finalY + 18);
  doc.text(formatCurrencyPDF(sale.total), pageWidth - margin, finalY + 18, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(60, 60, 60);
  doc.text('Payé:', pageWidth - 95, finalY + 26);
  doc.text(formatCurrencyPDF(sale.montant_paye), pageWidth - margin, finalY + 26, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const reste = sale.total - sale.montant_paye;
  if (reste > 0) {
    doc.setTextColor(220, 38, 38);
  } else {
    doc.setTextColor(22, 163, 74);
  }
  doc.text('Reste:', pageWidth - 95, finalY + 34);
  doc.text(formatCurrencyPDF(reste), pageWidth - margin, finalY + 34, { align: 'right' });

  if (sale.statut !== 'payee') {
    doc.setDrawColor(220, 38, 38);
    doc.setLineWidth(0.5);
    doc.line(pageWidth - 95, finalY + 36, pageWidth - margin, finalY + 36);
  }

  const statutText = sale.statut === 'payee' ? 'PAYÉE' : sale.statut === 'partielle' ? 'PAIEMENT PARTIEL' : 'IMPAYÉE';
  const statutColor = sale.statut === 'payee' ? [22, 163, 74] : sale.statut === 'partielle' ? [245, 158, 11] : [220, 38, 38];

  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(statutColor[0], statutColor[1], statutColor[2]);
  doc.text(statutText, pageWidth - margin, finalY + 48, { align: 'right' });

  if (finalY + 60 < pageHeight - 30) {
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(120, 120, 120);
    const footerText = 'Merci pour votre confiance';
    doc.text(footerText, pageWidth / 2, pageHeight - 25, { align: 'center' });

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);

    if (settings?.nom_entreprise) {
      doc.text(settings.nom_entreprise, pageWidth / 2, pageHeight - 14, { align: 'center' });
    }

    const contactInfo = [];
    if (settings?.adresse) contactInfo.push(settings.adresse);
    if (settings?.telephone) contactInfo.push(`Tél: ${settings.telephone}`);
    if (settings?.email) contactInfo.push(settings.email);

    if (contactInfo.length > 0) {
      doc.text(contactInfo.join(' | '), pageWidth / 2, pageHeight - 9, { align: 'center' });
    }
  }

  doc.save(`Facture_${sale.numero_facture}.pdf`);
};
