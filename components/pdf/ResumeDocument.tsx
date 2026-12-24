import path from "node:path";
import { Document, Font, Page, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { ProfileDraft } from "@/lib/profile";
import type { ResumeCopy } from "@/agent/resume-generator";

const fonts = path.join(process.cwd(), "node_modules/@fontsource/inter/files");
const subsets = ["latin", "latin-ext", "greek", "greek-ext", "cyrillic", "cyrillic-ext", "vietnamese"];
const families = subsets.map((subset) => "Inter-" + subset);
subsets.forEach((subset, index) => {
  Font.register({ family: families[index], fonts: [400, 700].map((fontWeight) => ({
    src: path.join(fonts, "inter-" + subset + "-" + fontWeight + "-normal.woff"), fontWeight,
  })) });
});

const navy = "rgb(29, 57, 87)";
const ink = "rgb(54, 65, 83)";
const heading = { fontSize: 11, color: navy, fontWeight: 700, letterSpacing: 1.2,
  marginTop: 17, marginBottom: 6, paddingBottom: 4, borderBottomWidth: 0.6, borderBottomColor: navy };
type Props = { profile: ProfileDraft; email: string; copy: ResumeCopy; count: (pages: number) => void };

export function ResumeDocument({ profile: p, email, copy, count }: Props): React.JSX.Element {
  const education = [p.degree, p.study, p.institution, p.year].filter(Boolean);
  return (
    <Document title={p.name + " - Resume"} language="en">
      <Page size="A4" style={{ fontFamily: families, color: ink, fontSize: 10.5,
        lineHeight: 1.45, paddingHorizontal: 44, paddingVertical: 42 }}>
        <Text style={{ fontSize: 24, lineHeight: 1.35, fontWeight: 700, color: navy }}>{p.name}</Text>
        <Text style={{ fontSize: 14, lineHeight: 1.5, color: navy, marginBottom: 5 }}>{p.title}</Text>
        <Text>{[email, p.phone, p.location].filter(Boolean).join("   •   ")}</Text>
        {[p.linkedin, p.portfolio].filter(Boolean).map((url, i) => <Text key={i}>{url}</Text>)}
        <Text style={heading} minPresenceAhead={36}>PROFESSIONAL SUMMARY</Text>
        <Text>{copy.summary}</Text>
        <Text style={heading} minPresenceAhead={36}>SKILLS</Text>
        <Text>{p.skills.join("   •   ")}</Text>
        {p.roles.length > 0 && <Text style={heading} minPresenceAhead={72}>WORK EXPERIENCE</Text>}
        {p.roles.map((role, i) => (
          <View key={i} style={{ marginBottom: 8 }}>
            <View wrap={false} minPresenceAhead={28}>
              <Text style={{ fontWeight: 700, color: navy }}>
                {[role.title, role.company].filter(Boolean).join("  /  ")}
              </Text>
              <Text>{[role.start, role.current ? "Present" : role.end].filter(Boolean).join(" – ")}</Text>
            </View>
            {copy.bullets[i].map((line, j) => (
              <View key={j} wrap={false} style={{ flexDirection: "row", marginTop: 3 }}>
                <Text style={{ width: 14 }}>•</Text><Text style={{ flex: 1 }}>{line}</Text>
              </View>
            ))}
          </View>
        ))}
        {education.length > 0 && <View wrap={false}>
          <Text style={heading}>EDUCATION</Text>
          <Text>{education.join("   •   ")}</Text>
        </View>}
        <Text fixed style={{ position: "absolute", bottom: 20, right: 44, fontSize: 9 }}
          render={({ pageNumber, totalPages }) => {
            if (totalPages) count(totalPages);
            return totalPages > 1 ? pageNumber + " / " + totalPages : "";
          }} />
      </Page>
    </Document>
  );
}

export async function renderResume(profile: ProfileDraft, email: string, copy: ResumeCopy): Promise<Buffer | null> {
  const p = profile;
  const printed = [p.name, p.title, email, p.phone, p.location, p.linkedin, p.portfolio,
    p.degree, p.study, p.institution, p.year, ...p.skills, copy.summary, ...copy.bullets.flat(),
    ...p.roles.flatMap((role) => [role.title, role.company])].join("");
  const descriptors = families.map((fontFamily) => ({ fontFamily }));
  await Promise.all(descriptors.map((descriptor) => Font.load(descriptor)));
  const faces = descriptors.map((descriptor) => Font.getFont(descriptor).data);
  for (const symbol of new Set(printed)) {
    const code = symbol.codePointAt(0);
    if (code && !/\s/.test(symbol) && !faces.some((face) => face?.hasGlyphForCodePoint(code)))
      throw new RangeError("Unsupported character");
  }
  let pages = 0;
  const pdf = await renderToBuffer(<ResumeDocument profile={profile} email={email} copy={copy}
    count={(total): void => { pages = total; }} />);
  if (!pages) throw new Error("Missing PDF page count");
  return pages <= 2 ? pdf : null;
}
