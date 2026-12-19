import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';

interface EtiquetaInput {
    produtoNome: string;
    lote: string;
    validade: string; // AAAA-MM-DD
    quantidade: number;
    unidade: string;
    codigoUnico: string;
}

const MM = 72 / 25.4;

function formatarValidade(iso: string): string {
    const [ano, mes, dia] = iso.split('-');
    return `${dia}/${mes}/${ano}`;
}

export async function gerarEtiquetaPdf(etiqueta: EtiquetaInput): Promise<Buffer> {
    const qrPng = await QRCode.toBuffer(etiqueta.codigoUnico, {
        errorCorrectionLevel: 'M',
        margin: 0,
        width: 240,
    });

    const doc = new PDFDocument({
        size: [50 * MM, 30 * MM],
        margins: { top: 2 * MM, bottom: 2 * MM, left: 2 * MM, right: 2 * MM },
    });

    const partes: Buffer[] = [];
    doc.on('data', (parte) => partes.push(parte));
    const pronto = new Promise<Buffer>((resolve) =>
        doc.on('end', () => resolve(Buffer.concat(partes))),
    );

    doc.fontSize(8).font('Helvetica-Bold')
        .text(etiqueta.produtoNome, 2 * MM, 2 * MM, { width: 30 * MM, ellipsis: true });
    doc.fontSize(7).font('Helvetica')
        .text(`Lote ${etiqueta.lote}`, 2 * MM, 8 * MM, { width: 30 * MM })
        .text(`Val ${formatarValidade(etiqueta.validade)}`, 2 * MM, 12 * MM, { width: 30 * MM })
        .text(`${etiqueta.quantidade} ${etiqueta.unidade}`, 2 * MM, 16 * MM, { width: 30 * MM });
    doc.image(qrPng, 33 * MM, 4 * MM, { width: 14 * MM, height: 14 * MM });
    doc.fontSize(7).font('Helvetica-Bold')
        .text(etiqueta.codigoUnico, 30 * MM, 19 * MM, { width: 19 * MM, align: 'center' });

    doc.end();
    return pronto;
}