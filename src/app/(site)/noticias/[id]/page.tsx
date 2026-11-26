import { Noticia, fetchNoticiaById, fetchNoticias } from "@/data/noticias-db";
import { notFound } from "next/navigation";
import Link from "next/link";
import { normalizeImagePath } from "@/utils/imagePath";


// Gallery columns by number of extra images: 1 full width, 2 side by side, 3 in a row, 4 as 2x2 (2x2 on mobile too).
const GALLERY_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2",
};

// A content line written as [Name](/files/pdf/file.pdf) is shown as a document button.
const PDF_LINE = /^\[([^\]]+)\]\(((?:\/(?!\/)|https:\/\/)[^\s)]+\.pdf)\)$/i;

// Returns the documents of a paragraph made only of PDF lines, otherwise null.
function parseDocumentos(paragrafo: string) {
  const matches = paragrafo.trim().split("\n").map((linha) => linha.trim().match(PDF_LINE));
  return matches.every((m) => m !== null) ? matches.map((m) => ({ nome: m[1], href: m[2] })) : null;
}

export default async function NoticiaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const noticiaId = parseInt(id);
  const noticia = await fetchNoticiaById(noticiaId);
  if (!noticia) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="mb-8">
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Link href="/" className="hover:text-blue-600">
              Início
            </Link>
            <span>/</span>
            <Link href="/noticias" className="hover:text-blue-600">
              Notícias
            </Link>
            <span>/</span>
            <span className="text-gray-900">{noticia.titulo}</span>
          </div>
        </nav>

        <article className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="flex h-90 md:h-90">
            <img
              src={normalizeImagePath(noticia.imagem) ?? ""}
              alt={noticia.titulo}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-4 left-4">
              <span className="bg-blue-800 text-white px-4 py-2 rounded-full text-sm font-semibold">
                {noticia.categoria && noticia.categoria.trim() !== "" ? noticia.categoria : "Sem categoria"}
              </span>
            </div>
          </div>
          
          <div className="p-8">
            <div className="flex items-center text-sm text-gray-500 mb-6">
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              {noticia.data}
            </div>


            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
              {noticia.titulo}
            </h1>            

            <div className="mb-4">
              <span className="bg-blue-800 text-white px-3 py-1 rounded-full text-sm font-semibold">
                {noticia.categoria && noticia.categoria.trim() !== "" ? noticia.categoria : "Sem categoria"}
              </span>
            </div>

            <div className="prose prose-lg max-w-none">
              {noticia.resumo && typeof noticia.resumo === "string" && (
                <div className="mb-6 text-gray-700 text-lg leading-relaxed">
                  {noticia.resumo.split('\n\n').map((paragrafo, index) => (
                    <p key={paragrafo.slice(0,10) + index} className="whitespace-pre-line">
                      {paragrafo}
                    </p>
                  ))}
                </div>
              )}
              {noticia.imagens_extra.length > 0 && (
                <div className={`not-prose my-6 grid gap-3 ${GALLERY_COLS[Math.min(noticia.imagens_extra.length, 4)]}`}>
                  {noticia.imagens_extra.map((src, i) => (
                    <a
                      key={src + i}
                      href={src}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`block overflow-hidden rounded-lg bg-gray-100 ${
                        noticia.imagens_extra.length === 1 ? "" : "aspect-[4/3]"
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${noticia.titulo} (imagem ${i + 2})`}
                        loading="lazy"
                        className={`w-full transition-transform hover:scale-105 ${
                          noticia.imagens_extra.length === 1 ? "h-auto" : "h-full object-cover"
                        }`}
                      />
                    </a>
                  ))}
                </div>
              )}
              {noticia.conteudo && (
                <div className="space-y-4 text-black">
                  {noticia.conteudo.split('\n\n').map((paragrafo, index) => {
                    const key = paragrafo.slice(0,10) + index;
                    const documentos = parseDocumentos(paragrafo);
                    if (documentos) {
                      return (
                        <ul key={key} className="not-prose space-y-3">
                          {documentos.map((doc, i) => (
                            <li key={doc.href + i}>
                              <a
                                href={doc.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 font-semibold text-blue-800 transition-colors hover:bg-blue-100"
                              >
                                <span>{doc.nome}</span>
                                <span className="shrink-0 rounded bg-blue-800 px-2 py-1 text-xs text-white">PDF</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    return (
                      <p key={key} className="whitespace-pre-line">
                        {paragrafo}
                        {noticia.id === 3 && index === 0 && (
                          <>
                            {' '}
                            <a
                              href="/files/pdf/relatorios-de-contas/Relatorio-contas-2024.pdf"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-700 underline ml-2"
                            >
                              aqui
                            </a>
                          </>
                        )}
                      </p>
                    );
                  })}
                  {(() => {
                    const partes = noticia.conteudo.split('\n\n');
                    const ultimaLinha = partes[partes.length - 1];
                    const isImagem = ultimaLinha && /\.(jpg|jpeg|png|gif|svg)$/.test(ultimaLinha);
                    return isImagem ? (
                      <img src={ultimaLinha} alt="Imagem da notícia" style={{ marginTop: 16, maxWidth: '100%' }} />
                    ) : null;
                  })()}
                </div>
              )}
            </div>

            <div className="mt-8 pt-8 border-t border-gray-200">
              <Link
                href="/noticias"
                className="inline-flex items-center bg-blue-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-900 transition-colors"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
                Voltar às Notícias
              </Link>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}

export async function generateStaticParams() {
  const noticias = await fetchNoticias();
  return noticias.map((noticia) => ({
    id: noticia.id.toString(),
  }));
}

// News changes revalidate on demand from the admin (revalidatePublicSite); this is only a safety net.
// Keep it long: every regeneration queries Neon and keeps its compute awake (free-plan CU-hours).
export const revalidate = 86400;
