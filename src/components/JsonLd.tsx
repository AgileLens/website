/** Structured data for search engines. */
export default function JsonLd({ data }: { data: object }) {
  // "<" is escaped so text in the data cannot close the script element.
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
