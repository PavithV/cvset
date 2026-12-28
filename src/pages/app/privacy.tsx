import Head from 'next/head'
import styled from 'styled-components'
import { lighten } from 'polished'
import { colors } from '../../theme'

// The texts are those the app shows itself (docs/privacy.*.md in resumeApp).
const POLICIES = [
  {
    lang: 'de',
    title: 'Datenschutzerklärung der App CVset',
    sections: [
      {
        heading: 'Kurz gesagt',
        paragraphs: [
          'Alles, was du eingibst, bleibt auf deinem Gerät. Die App hat keinen Zugriff auf das Internet, kein Benutzerkonto, keine Werbung und keine Statistik. Wir bekommen keine Daten von dir.'
        ]
      },
      {
        heading: 'Was die App speichert',
        paragraphs: [
          'Deine Lebensläufe liegen im privaten Speicher der App. Andere Apps können sie dort nicht lesen.',
          'Dazu kommen das zuletzt erstellte PDF mit seinen Arbeitsdateien, die zuletzt gespeicherte oder geteilte Datei und der Bildschirm, der zuletzt offen war.',
          'Die Sicherung von Android in die Cloud und die Übertragung auf ein neues Gerät sind für diese App ausgeschaltet.'
        ]
      },
      {
        heading: 'Wann Daten die App verlassen',
        paragraphs: [
          'Nur wenn du selbst eine Datei speicherst oder teilst. Du wählst den Ort oder die App. Was dort mit der Datei geschieht, zum Beispiel bei einem Cloud-Speicher oder einer E-Mail, bestimmt dieser Anbieter.',
          'Links in der App und im PDF öffnen sich in deinem Browser. Dafür gelten die Regeln des Browsers und der Webseite.'
        ]
      },
      {
        heading: 'Berechtigungen',
        paragraphs: [
          'Die App braucht keine. Beim Importieren und Speichern bekommt sie nur Zugriff auf die eine Datei, die du auswählst.'
        ]
      },
      {
        heading: 'Daten löschen',
        paragraphs: [
          'Einen Lebenslauf löschst du in der Liste. Das zuletzt erstellte PDF und die zuletzt gespeicherte oder geteilte Datei bleiben in der App, bis neue entstehen oder du in den Android-Einstellungen den Cache der App leerst. Mit der App löscht Android alle ihre Daten. Dateien, die du gespeichert oder geteilt hast, bleiben bestehen.'
        ]
      }
    ]
  },
  {
    lang: 'en',
    title: 'Privacy policy of the app CVset',
    sections: [
      {
        heading: 'In short',
        paragraphs: [
          'Everything you enter stays on your device. The app has no access to the internet, no user account, no ads and no statistics. We do not receive any data from you.'
        ]
      },
      {
        heading: 'What the app stores',
        paragraphs: [
          'Your resumes are in the private storage of the app. Other apps cannot read them there.',
          'It also keeps the last PDF with its working files, the last file you saved or shared, and which screen was open last.',
          'The cloud backup of Android and the transfer to a new device are switched off for this app.'
        ]
      },
      {
        heading: 'When data leaves the app',
        paragraphs: [
          'Only when you save or share a file yourself. You choose the place or the app. What happens to the file there, for example in a cloud storage or an email, is up to that provider.',
          'Links in the app and in the PDF open in your browser. The rules of the browser and the website apply there.'
        ]
      },
      {
        heading: 'Permissions',
        paragraphs: [
          'The app needs none. When you import or save, it only gets access to the one file you choose.'
        ]
      },
      {
        heading: 'Deleting data',
        paragraphs: [
          'You delete a resume in the list. The last PDF and the last file you saved or shared stay in the app until there are new ones or you clear the cache of the app in the Android settings. When you uninstall the app, Android deletes all its data. Files you have saved or shared remain.'
        ]
      }
    ]
  }
]

const DETAILS: Record<
  string,
  { scope: string; responsible: string; contact: string }
> = {
  de: {
    scope:
      'Diese Erklärung gilt nur für die Android-App CVset, nicht für diese Website. Stand: 28. Dezember 2026',
    responsible: 'Verantwortlich: Pavith Vickneswararajah',
    contact: 'Kontakt: '
  },
  en: {
    scope:
      'This policy applies only to the CVset Android app, not to this website. Last updated: December 28, 2026',
    responsible: 'Responsible: Pavith Vickneswararajah',
    contact: 'Contact: '
  }
}

const CONTACT = 'vpavith02@gmail.com'

const Main = styled.main`
  max-width: 40em;
  margin: 0 auto;
  padding: 3em 1.2em;
  line-height: 1.6;
  color: ${lighten(0.55, colors.background)};

  h1 {
    margin-bottom: 0.6em;
    font-size: 1.5em;
    font-weight: 500;
    color: ${colors.foreground};
  }

  h2 {
    margin: 1.6em 0 0.4em;
    font-size: 1.1em;
    font-weight: 500;
    color: ${colors.foreground};
  }

  p {
    margin-bottom: 0.7em;
  }

  a {
    color: ${colors.primary};
  }

  article + article {
    margin-top: 4em;
    padding-top: 3em;
    border-top: 1px solid ${colors.borders};
  }
`

export default function AppPrivacy() {
  return (
    <>
      <Head>
        <title>Privacy Policy of the Android App - CVset</title>
        <meta
          name="description"
          content="Privacy policy of the CVset Android app, in German and English."
        />
        <link rel="canonical" href="https://pavith.runs-on.dev/app/privacy" />
      </Head>
      <Main>
        <p>
          <a href="#de">Deutsch</a> · <a href="#en">English</a>
        </p>
        {POLICIES.map(({ lang, title, sections }) => (
          <article key={lang} id={lang} lang={lang}>
            <h1>{title}</h1>
            <p>{DETAILS[lang].scope}</p>
            <p>
              {DETAILS[lang].responsible}
              <br />
              {DETAILS[lang].contact}
              <a href={`mailto:${CONTACT}`}>{CONTACT}</a>
            </p>
            {sections.map(({ heading, paragraphs }) => (
              <section key={heading}>
                <h2>{heading}</h2>
                {paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </section>
            ))}
          </article>
        ))}
      </Main>
    </>
  )
}
