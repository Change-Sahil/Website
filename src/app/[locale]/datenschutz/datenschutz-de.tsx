// src/app/[locale]/datenschutz/datenschutz-de.tsx
//
// Deutsche Fassung der Datenschutzerklärung, bewusst NICHT über die
// Message-Dateien, sondern als eigenständiger Inhalt.
//
// Die englische Fassung (privacy-en.tsx) ist eine inhaltsgleiche Übertragung
// dieser Fassung. Jede Änderung hier muss dort nachgezogen werden.

import PrivacyDocument, { type PrivacySection } from "./privacy-document";

const INTRO: string[] = [
  "Mit dieser Datenschutzerklärung informiere ich Sie über die Verarbeitung personenbezogener Daten bei der Nutzung meiner Website. Personenbezogene Daten sind alle Informationen, die sich auf eine identifizierte oder identifizierbare natürliche Person beziehen.",
  "Diese Website dient der Information über meine Leistungen, der Kontaktaufnahme sowie der Bereitstellung digitaler Angebote wie des Übergabe-Checks zur organisationalen Übergabefähigkeit.",
];

const SECTIONS: PrivacySection[] = [
  {
    title: "Verantwortlicher",
    block: [
      "Seref Sahil",
      "Change-Werkstatt Sahil",
      "Wiesendorfstraße 6",
      "73433 Aalen",
      "Deutschland",
      "",
      "E-Mail: seref.sahil@change-werkstatt-sahil.com",
      "Telefon: +49 176 840 765 07",
    ].join("\n"),
  },
  {
    title: "Zwecke und Rechtsgrundlagen der Verarbeitung",
    paragraphs: [
      "Ich verarbeite personenbezogene Daten insbesondere zu folgenden Zwecken:",
    ],
    list: [
      "Bereitstellung und sicherer Betrieb der Website",
      "Verarbeitung technisch erforderlicher Verbindungsdaten und Server-Logfiles",
      "Bearbeitung von Anfragen über das Kontaktformular",
      "Vereinbarung von Gesprächsterminen über eine externe Terminbuchung",
      "Kommunikation per E-Mail oder Telefon",
      "Durchführung und Auswertung des Übergabe-Checks zur organisationalen Übergabefähigkeit",
      "Speicherung der im Übergabe-Check gegebenen Antworten und der daraus berechneten Auswertungsergebnisse",
      "Erstellung und Bereitstellung eines persönlichen Ergebnis- und Arbeitsberichts",
      "Versand des Ergebnisberichts per E-Mail, sofern dieser von Ihnen angefordert wird",
      "Versand gelegentlicher fachlicher Impulse, sofern Sie hierin ausdrücklich eingewilligt haben",
      "IT-Sicherheit und Missbrauchsprävention",
    ],
    after: [
      "Als Rechtsgrundlagen kommen insbesondere Art. 6 Abs. 1 lit. b DSGVO für vorvertragliche Maßnahmen und die Erfüllung vertraglicher oder von Ihnen angeforderter Leistungen, Art. 6 Abs. 1 lit. f DSGVO aufgrund meines berechtigten Interesses am sicheren und wirtschaftlichen Betrieb meiner Website sowie, soweit erforderlich, Art. 6 Abs. 1 lit. a DSGVO aufgrund Ihrer Einwilligung in Betracht.",
    ],
  },
  {
    title: "Hosting und Bereitstellung der Website",
    paragraphs: [
      "Meine Website wird über Vercel bereitgestellt. Anbieter ist die Vercel Inc., USA.",
      "Beim Aufruf der Website werden technisch notwendige Daten verarbeitet, um die Website auszuliefern und ihren sicheren Betrieb zu gewährleisten. Hierzu können insbesondere IP-Adresse, Datum und Uhrzeit des Zugriffs, aufgerufene Seite, Referrer-URL, Browser, Betriebssystem und weitere technische Verbindungsdaten gehören.",
      "Diese Daten können in Server-Logfiles verarbeitet werden und dienen insbesondere der Bereitstellung, Stabilität, Fehleranalyse und Sicherheit der Website. Nach Angaben von Vercel werden die Laufzeitprotokolle (Runtime Logs) bei dem derzeit genutzten Tarif eine Stunde lang vorgehalten.",
      "Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt im sicheren und zuverlässigen Betrieb meines Internetangebots.",
      "Im Rahmen der Nutzung von Vercel kann eine Verarbeitung personenbezogener Daten außerhalb des Europäischen Wirtschaftsraums, insbesondere in den USA, stattfinden. Für entsprechende Datenübermittlungen werden die datenschutzrechtlich vorgesehenen Garantien eingesetzt.",
    ],
  },
  {
    title: "Kontaktaufnahme und Kontaktformular",
    paragraphs: [
      "Wenn Sie mich über das Kontaktformular, per E-Mail oder telefonisch kontaktieren, verarbeite ich die von Ihnen übermittelten Angaben, beispielsweise Ihren Namen, Ihre E-Mail-Adresse, Ihr Unternehmen, Ihre Telefonnummer und den Inhalt Ihrer Nachricht.",
      "Im Kontaktformular sind Name, E-Mail-Adresse und Nachricht Pflichtangaben. Ohne diese Angaben kann die Anfrage nicht übermittelt werden. Die Angabe von Unternehmen und Telefonnummer ist freiwillig.",
      "Die Angaben aus dem Kontaktformular werden nicht in einer Datenbank der Website gespeichert. Sie werden über den unter „Versand von E-Mails / Resend“ beschriebenen Dienst als E-Mail an mein geschäftliches Postfach übermittelt, das unter „Geschäftliche E-Mail-Kommunikation / Microsoft 365“ beschrieben ist.",
      "Zum Schutz vor automatisierten Massenanfragen wird beim Absenden Ihre IP-Adresse kurzzeitig im Arbeitsspeicher des Servers verarbeitet, um die Zahl der Anfragen pro Minute zu begrenzen. Eine Speicherung in einer Datenbank erfolgt dabei nicht.",
      "Die Verarbeitung erfolgt, um Ihre Anfrage zu bearbeiten und mit Ihnen zu kommunizieren.",
      "Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit Ihre Anfrage auf eine mögliche Zusammenarbeit oder einen Vertrag gerichtet ist. Im Übrigen erfolgt die Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt in der effizienten Bearbeitung eingehender Anfragen.",
      "Ich bewahre entsprechende Daten so lange auf, wie dies zur Bearbeitung und Dokumentation Ihrer Anfrage erforderlich ist. Soweit gesetzliche Aufbewahrungspflichten bestehen, bleiben diese unberührt.",
    ],
  },
  {
    title: "Terminbuchung über Microsoft Bookings",
    paragraphs: [
      "Für die Vereinbarung von Gesprächsterminen verlinke ich auf die Terminbuchung „Bookings with me“ von Microsoft (outlook.office.com). Die Terminbuchung öffnet sich in einem neuen Fenster und ist nicht in meine Website eingebettet. Daten werden erst an Microsoft übermittelt, wenn Sie diesen Link aufrufen.",
      "Für eine Buchung geben Sie dort insbesondere Ihren Namen, Ihre E-Mail-Adresse und den gewünschten Termin an. Diese Angaben verarbeite ich, um den Termin zu vereinbaren und durchzuführen.",
      "Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die Buchung auf eine mögliche Zusammenarbeit gerichtet ist, im Übrigen Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt in einer einfachen Terminvereinbarung.",
      "Bei der Nutzung von Microsoft-Diensten kann eine Verarbeitung personenbezogener Daten außerhalb des Europäischen Wirtschaftsraums, insbesondere in den USA, nicht ausgeschlossen werden. Ergänzend gelten die Datenschutzhinweise von Microsoft.",
    ],
  },
  {
    title: "Übergabe-Check zur organisationalen Übergabefähigkeit",
    paragraphs: [
      "Auf meiner Website können Sie freiwillig einen Übergabe-Check zur organisationalen Übergabefähigkeit Ihres Unternehmens durchführen.",
      "Im Rahmen des Übergabe-Checks beantworten Sie 24 Aussagen zu sechs Bereichen der organisationalen Übergabefähigkeit. Ihre Antworten werden verarbeitet, um daraus die jeweiligen Dimensionswerte und die zugehörigen Auswertungstexte zu berechnen.",
      "Auf Grundlage bestimmter Einzelantworten können zusätzlich Hinweise auf Aspekte erzeugt werden, die im Hinblick auf eine mögliche Unternehmensübergabe einer genaueren Betrachtung bedürfen.",
      "Der Übergabe-Check dient einer strukturierten Erstindikation. Er stellt keine umfassende Organisationsanalyse oder persönliche Nachfolgeberatung dar. Es findet keine automatisierte Entscheidung statt, die Ihnen gegenüber rechtliche Wirkung entfaltet oder Sie in vergleichbarer Weise erheblich beeinträchtigt.",
    ],
  },
  {
    title: "Durchführung ohne Kontaktdaten",
    paragraphs: [
      "Für die Durchführung des Übergabe-Checks müssen Sie zunächst weder Ihren Namen noch Ihre E-Mail-Adresse angeben.",
      "Ihre Antworten und die daraus berechneten Ergebnisse werden zunächst unter einer technischen Kennung gespeichert. Eine unmittelbare Zuordnung zu Ihrem Namen oder Ihrer E-Mail-Adresse erfolgt zu diesem Zeitpunkt nicht.",
    ],
  },
  {
    title: "Persönlicher Ergebnis- und Arbeitsbericht",
    paragraphs: [
      "Nach Abschluss des Übergabe-Checks können Sie freiwillig einen persönlichen Ergebnis- und Arbeitsbericht per E-Mail anfordern.",
      "Wenn Sie diese Möglichkeit nutzen, werden die von Ihnen angegebenen Kontaktdaten mit dem zuvor durchgeführten Übergabe-Check verknüpft. Dadurch können die Antworten und Auswertungsergebnisse ab diesem Zeitpunkt Ihrer Person zugeordnet werden.",
      "Der persönliche Ergebnis- und Arbeitsbericht kann neben den bereits angezeigten Ergebnissen weitere für die Bearbeitung bestimmte Inhalte enthalten, beispielsweise eine Zusammenfassung des Profils, ausgewählte Fragen für die interne Diskussion und Arbeitsimpulse für mögliche nächste Schritte.",
      "Für die Anforderung sind Name, E-Mail-Adresse und die Bestätigung der Datenschutzhinweise erforderlich. Ohne diese Angaben kann der Bericht nicht versendet werden. Die Angabe des Unternehmens ist freiwillig.",
      "Ihre Kontaktdaten werden verwendet, um den von Ihnen angeforderten Ergebnisbericht bereitzustellen und die damit unmittelbar zusammenhängende Kommunikation zu ermöglichen.",
      "Die E-Mail mit dem Bericht enthält einen Link zu Ihrer Ergebnisseite. Wer diesen Link kennt, kann die Ergebnisse aufrufen. Bitte geben Sie ihn deshalb nur gezielt weiter. Ergebnis-, Vergleichs- und Teilnahmeseiten sind für Suchmaschinen gesperrt, und beim Aufruf externer Links von diesen Seiten wird ihre Adresse nicht an die verlinkte Seite übermittelt. Mit dem Löschen der Daten nach den unter „Speicherdauer der Daten des Übergabe-Checks“ genannten Fristen wird auch der Link ungültig.",
      "Bei jeder Anforderung erhalte ich eine interne Benachrichtigung per E-Mail. Sie enthält ausschließlich Ihren Namen, Ihre E-Mail-Adresse, gegebenenfalls Ihr Unternehmen und den Zeitpunkt der Anforderung. Ihre Antworten, die berechneten Ergebnisse und der Link zur Ergebnisseite sind darin nicht enthalten. Die Benachrichtigung dient dazu, dass ich von der Anforderung erfahre und auf mögliche Rückfragen reagieren kann.",
      "Die Anforderung des Ergebnisberichts stellt keine Anmeldung zu einem Newsletter dar. Ihre E-Mail-Adresse wird dadurch nicht automatisch für Newsletter oder sonstige regelmäßige Werbe-E-Mails verwendet.",
      "Im Formular können Sie zusätzlich freiwillig einwilligen, gelegentlich fachliche Impulse zur Unternehmensnachfolge zu erhalten. In diesem Fall werden die Einwilligung und ihr Zeitpunkt gespeichert. Die Einwilligung ist keine Voraussetzung für den Bericht. Rechtsgrundlage ist Art. 6 Abs. 1 lit. a DSGVO. Sie können die Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen, etwa per E-Mail an die oben genannte Adresse. Die Angabe wird zusammen mit Ihren Kontaktdaten nach den unter „Speicherdauer der Daten des Übergabe-Checks“ genannten Fristen gelöscht.",
    ],
  },
  {
    title: "Perspektivvergleich",
    paragraphs: [
      "Mit dem Perspektivvergleich können Einschätzungen mehrerer Personen zu einem gemeinsamen Unternehmen zusammengeführt und miteinander verglichen werden. Der Initiator des Perspektivvergleichs kann hierzu Einladungslinks für weitere Personen, beispielsweise Führungskräfte oder Schlüsselpersonen, erstellen und weitergeben.",
      "Zum Anlegen eines Perspektivvergleichs sind Name und E-Mail-Adresse des Initiators erforderlich. Die Kontaktdaten werden benötigt, um den Zugang zum Vergleich bereitzustellen und die zugehörigen Benachrichtigungen zu versenden. Mit dem Anlegen wird zugleich der persönliche Ergebnis- und Arbeitsbericht bereitgestellt.",
      "Beim Erstellen einer Einladung kann der Initiator freiwillig eine kurze Notiz hinterlegen. Das Formular bittet ausdrücklich darum, keine Namen einzutragen, sondern eine Rolle oder einen Bereich, beispielsweise „Fertigung“. Die Notiz ist nur in der Verwaltungsansicht des Initiators sichtbar und wird nicht an die eingeladene Person weitergegeben. Enthält sie dennoch Angaben zu einer bestimmten Person, stammen diese Daten nicht von der betroffenen Person selbst, sondern vom Initiator. Sie werden ausschließlich zur Zuordnung der Einladungen verwendet und mit dem Perspektivvergleich gelöscht.",
      "Bei der Teilnahme werden insbesondere die über den Einladungslink zugeordnete Rolle, die Antworten auf den Übergabe-Check sowie die daraus berechneten Dimensionswerte verarbeitet und dem jeweiligen Perspektivvergleich zugeordnet.",
      "Die Vergleichsauswertung kann zusammengefasste Ergebnisse verschiedener Rollen sowie Unterschiede zwischen den Einschätzungen darstellen. Sie dient dazu, Übereinstimmungen und unterschiedliche Wahrnehmungen sichtbar zu machen.",
      "Die Ergebnisse werden nicht als vollständig anonym bezeichnet. Insbesondere bei kleinen Teilnehmergruppen kann es trotz zusammengefasster oder rollenbezogener Darstellung möglich sein, einzelne Einschätzungen einer bestimmten Person zuzuordnen. Teilnehmer werden hierauf vor der Teilnahme hingewiesen.",
      "Der Initiator des Perspektivvergleichs erhält Zugriff auf die vorgesehene Vergleichsauswertung. Er kann außerdem per E-Mail darüber informiert werden, wenn weitere eingeladene Personen teilgenommen haben oder neue Ergebnisse im von ihm angelegten Perspektivvergleich verfügbar sind. Diese Benachrichtigungen dienen ausschließlich der Durchführung und Bereitstellung des vom Initiator selbst angelegten Perspektivvergleichs und sind keine Anmeldung zu einem Newsletter oder zu sonstiger werblicher Kommunikation.",
      "Rechtsgrundlage für die Verarbeitung im Zusammenhang mit der angeforderten Bereitstellung des Ergebnisberichts bzw. des Perspektivvergleichs ist Art. 6 Abs. 1 lit. b DSGVO, soweit die Verarbeitung zur Durchführung der vom Nutzer angeforderten Leistung erforderlich ist. Soweit eine Verarbeitung darüber hinaus auf einer Einwilligung beruht, ist Art. 6 Abs. 1 lit. a DSGVO die Rechtsgrundlage.",
    ],
  },
  {
    title: "Speicherung der Daten des Übergabe-Checks / Supabase",
    paragraphs: [
      "Für die Speicherung und technische Verarbeitung der Daten des Übergabe-Checks nutze ich Supabase.",
      "Dabei können insbesondere folgende Daten verarbeitet werden:",
    ],
    list: [
      "technische Kennung des Testdurchlaufs",
      "Antworten auf die Aussagen des Übergabe-Checks",
      "daraus berechnete Dimensionswerte",
      "aufgrund einzelner Antworten erzeugte Hinweise",
      "technische Angaben zum Testdurchlauf, darunter Zeitpunkt, Version der Aussagen und eine Herkunftsangabe (eine Kampagnenkennung oder nur die Domain der verweisenden Seite, nie deren vollständige Adresse)",
      "gegebenenfalls Name und E-Mail-Adresse, wenn Sie einen persönlichen Ergebnis- und Arbeitsbericht anfordern oder einen Perspektivvergleich anlegen",
      "gegebenenfalls Ihr Unternehmen sowie die freiwillige Einwilligung in fachliche Impulse und deren Zeitpunkt",
      "bei einem Perspektivvergleich zusätzlich dessen Bezeichnung, die zugeordnete Rolle je Teilnahme, der Bearbeitungsstand der Einladungen, optionale Notizen zu Einladungen sowie die technischen Zugangskennungen der Beteiligten",
    ],
    after: [
      "Das für den Übergabe-Check verwendete Supabase-Projekt wird in einer europäischen Serverregion betrieben.",
      "Soweit im Rahmen der technischen Bereitstellung oder des Supports dennoch personenbezogene Daten außerhalb des Europäischen Wirtschaftsraums verarbeitet werden, erfolgt dies unter Beachtung der hierfür geltenden datenschutzrechtlichen Anforderungen und unter Verwendung geeigneter Garantien.",
    ],
  },
  {
    title: "Speicherdauer der Daten des Übergabe-Checks",
    paragraphs: [
      "Für alle Daten des Übergabe-Checks gilt eine einheitliche Speicherdauer von sechs Monaten.",
      "Ein einzelner Testdurchlauf wird sechs Monate nach seinem Abschluss vollständig gelöscht. Das gilt auch, wenn Sie einen persönlichen Ergebnis- und Arbeitsbericht angefordert haben: Ihre Kontaktdaten, Ihre Einwilligungen und eine etwaige Rückmeldung zum Check werden zusammen mit dem Testdurchlauf gelöscht.",
      "Ein Perspektivvergleich wird sechs Monate nach seiner letzten inhaltlichen Aktivität vollständig gelöscht, zusammen mit allen Einladungen, Notizen und den Testdurchläufen der Beteiligten einschließlich der Kontaktdaten des Initiators. Als letzte inhaltliche Aktivität gilt das jüngste der folgenden Ereignisse: das Anlegen des Vergleichs, das Erstellen einer Einladung, das Einlösen einer Einladung oder der Eingang einer Einschätzung. Das bloße Aufrufen einer Seite verlängert diese Frist nicht.",
      "Mit der Löschung werden die zugehörigen Ergebnis-, Verwaltungs- und Einladungslinks ungültig. Die Löschung erfolgt automatisiert durch eine täglich laufende Routine.",
      "Vor der Löschung fließt jeder Testdurchlauf in eine zusammengefasste Statistik ein, die ich zur Weiterentwicklung des Übergabe-Checks nutze. Sie enthält ausschließlich Zählwerte je Quartal, etwa wie oft eine Antwortstufe gewählt wurde, und keine Kennungen, keine Freitexte, keine Kontaktdaten, keine Unternehmensbezeichnungen und keinen Bezug zu einem Perspektivvergleich. Quartale mit weniger als fünf Testdurchläufen werden mit dem folgenden Quartal zusammengefasst. Diese Statistik lässt keinen Rückschluss auf einzelne Personen oder Unternehmen zu.",
      "Längere Speicherfristen gelten nur, soweit gesetzliche Aufbewahrungspflichten bestehen. E-Mails, die über mein Postfach ausgetauscht wurden, richten sich nach den Angaben unter „Geschäftliche E-Mail-Kommunikation / Microsoft 365“.",
    ],
  },
  {
    title: "Versand von E-Mails / Resend",
    paragraphs: [
      "Für den technischen Versand von E-Mails nutze ich Resend. Dies betrifft insbesondere die Zustellung angeforderter persönlicher Ergebnis- und Arbeitsberichte, die Benachrichtigungen an den Initiator eines Perspektivvergleichs sowie gegebenenfalls weitere über die Website ausgelöste E-Mail-Kommunikation.",
      "Dabei werden die für die Zustellung erforderlichen Daten verarbeitet. Hierzu können insbesondere Ihre E-Mail-Adresse, Ihr Name, der Inhalt der jeweiligen Nachricht sowie technische Informationen über den Versand gehören.",
      "Die Verarbeitung erfolgt zur Bereitstellung der von Ihnen angeforderten Kommunikation bzw. Leistung sowie zur zuverlässigen technischen Zustellung der E-Mail.",
      "Im Rahmen der Nutzung von Resend kann eine Verarbeitung personenbezogener Daten in den USA stattfinden. Für entsprechende internationale Datenübermittlungen werden die hierfür vorgesehenen datenschutzrechtlichen Garantien eingesetzt.",
    ],
  },
  {
    title: "Geschäftliche E-Mail-Kommunikation / Microsoft 365",
    paragraphs: [
      "Mein geschäftliches E-Mail-Postfach wird über Microsoft 365 (Outlook) betrieben. Dort gehen E-Mails ein, die Sie mir direkt schreiben, sowie die über die Website ausgelösten Nachrichten an mich, insbesondere Anfragen aus dem Kontaktformular und die interne Benachrichtigung über die Anforderung eines Ergebnisberichts. Auch E-Mails, die ich Ihnen schreibe, werden über dieses Postfach versendet und dort gespeichert.",
      "Dabei werden die Angaben verarbeitet, die in der jeweiligen E-Mail enthalten sind, beispielsweise Ihr Name, Ihre E-Mail-Adresse, der Inhalt der Nachricht sowie technische Informationen über Versand und Empfang.",
      "Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die Kommunikation auf eine mögliche Zusammenarbeit oder einen Vertrag gerichtet ist. Im Übrigen erfolgt die Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt in einer zuverlässigen geschäftlichen Kommunikation.",
      "E-Mails bewahre ich so lange auf, wie dies zur Bearbeitung und Dokumentation des jeweiligen Anliegens erforderlich ist. Soweit gesetzliche Aufbewahrungspflichten bestehen, bleiben diese unberührt.",
      "Bei der Nutzung von Microsoft-Diensten kann eine Verarbeitung personenbezogener Daten außerhalb des Europäischen Wirtschaftsraums, insbesondere in den USA, nicht ausgeschlossen werden. Für entsprechende Datenübermittlungen werden die datenschutzrechtlich vorgesehenen Garantien eingesetzt.",
    ],
  },
  {
    title: "Cookies, Tracking und Vercel Analytics",
    paragraphs: [
      "Ich setze keine Marketing- oder Retargeting-Cookies ein.",
      "Wenn Sie eine Sprachfassung aufrufen, die nicht der Spracheinstellung Ihres Browsers entspricht, oder die Sprache wechseln, wird das technisch notwendige Cookie „NEXT_LOCALE“ gesetzt. Es speichert die gewählte Sprache und wird beim Schließen des Browsers gelöscht.",
      "Während Sie den Übergabe-Check ausfüllen, werden Ihre Antworten im lokalen Speicher Ihres Browsers (localStorage) abgelegt, damit Sie nach einer Unterbrechung fortfahren können. Dieser Zwischenstand wird dabei nicht an mich übermittelt. Er wird gelöscht, sobald Sie den Check absenden oder neu beginnen. Andernfalls bleibt er gespeichert, bis Sie ihn über die Einstellungen Ihres Browsers löschen.",
      "Beim Wechsel der Sprache wird die aktuelle Scrollposition kurz im Sitzungsspeicher Ihres Browsers (sessionStorage) abgelegt, damit die Seite in der anderen Sprache an derselben Stelle erscheint. Der Eintrag wird unmittelbar nach dem Seitenwechsel wieder entfernt.",
      "Das Speichern dieser Informationen auf Ihrem Endgerät und ihr Auslesen sind erforderlich, um die von Ihnen gewünschten Funktionen bereitzustellen (§ 25 Abs. 2 Nr. 2 TDDDG). Die weitere Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO.",
      "Zur statistischen Auswertung der Nutzung meiner Website verwende ich Vercel Analytics. Dabei werden Nutzungsdaten verarbeitet, um beispielsweise Seitenaufrufe und die technische Nutzung der Website statistisch auszuwerten.",
      "Vercel Analytics arbeitet ohne Cookies. Nach Angaben von Vercel werden Besuche über einen aus der Anfrage gebildeten Hashwert unterschieden, der nach 24 Stunden verworfen wird. Erfasst werden insbesondere die aufgerufene Seite, der Referrer, der ungefähre Standort, Betriebssystem, Browser und Gerätetyp. Im Übergabe-Check werden zusätzlich einzelne Schritte gezählt, etwa das Erreichen eines Bereichs oder das Absenden. Antworten oder Kontaktdaten werden dabei nicht übermittelt. Bei Ergebnis-, Vergleichs- und Teilnahmeseiten wird die in der Adresse enthaltene Kennung vor der Übermittlung entfernt, sodass Vercel Analytics nur die Art der Seite erfährt.",
      "Vercel Analytics wird nicht von mir eingesetzt, um personenbezogene Nutzerprofile für Werbezwecke zu erstellen oder Nutzer über verschiedene Websites hinweg zu verfolgen.",
      "Rechtsgrundlage ist, soweit keine Einwilligung erforderlich ist, Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse liegt in der technischen Optimierung und statistischen Auswertung meiner Website.",
      "Sollten künftig Dienste eingesetzt werden, für die eine vorherige Einwilligung erforderlich ist, werden diese erst nach entsprechender Einwilligung eingesetzt und diese Datenschutzerklärung entsprechend ergänzt.",
    ],
  },
  {
    title: "Empfänger und Auftragsverarbeiter",
    paragraphs: [
      "Zur Bereitstellung meiner Website und der darüber angebotenen Funktionen setze ich technische Dienstleister ein.",
      "Hierzu gehören insbesondere Anbieter für:",
    ],
    list: [
      "Hosting und Bereitstellung der Website",
      "Datenbank und Speicherung der Daten des Übergabe-Checks",
      "technischen Versand von E-Mails",
      "Bereitstellung meines E-Mail-Postfachs",
      "Terminbuchung",
    ],
    after: [
      "Soweit diese Dienstleister personenbezogene Daten in meinem Auftrag verarbeiten, erfolgt die Verarbeitung auf Grundlage der datenschutzrechtlich erforderlichen Vereinbarungen.",
      "Eine Weitergabe personenbezogener Daten an andere Empfänger erfolgt nur, wenn dies zur Erbringung einer von Ihnen angeforderten Leistung erforderlich ist, eine gesetzliche Verpflichtung besteht, Sie eingewilligt haben oder eine andere Rechtsgrundlage die Übermittlung erlaubt.",
    ],
  },
  {
    title: "Drittlandübermittlung",
    paragraphs: [
      "Bei der Nutzung einzelner technischer Dienstleister kann nicht ausgeschlossen werden, dass personenbezogene Daten außerhalb der Europäischen Union oder des Europäischen Wirtschaftsraums verarbeitet werden.",
      "Soweit für das jeweilige Drittland kein Angemessenheitsbeschluss der Europäischen Kommission besteht, erfolgt eine entsprechende Übermittlung nur unter Beachtung der Voraussetzungen der Art. 44 ff. DSGVO und unter Verwendung geeigneter Garantien, soweit diese erforderlich sind.",
    ],
  },
  {
    title: "Ihre Rechte",
    paragraphs: [
      "Sie haben im Rahmen der gesetzlichen Voraussetzungen insbesondere folgende Rechte:",
    ],
    list: [
      "Recht auf Auskunft gemäß Art. 15 DSGVO",
      "Recht auf Berichtigung gemäß Art. 16 DSGVO",
      "Recht auf Löschung gemäß Art. 17 DSGVO",
      "Recht auf Einschränkung der Verarbeitung gemäß Art. 18 DSGVO",
      "Recht auf Datenübertragbarkeit gemäß Art. 20 DSGVO",
      "Recht auf Widerspruch gemäß Art. 21 DSGVO",
      "Recht auf Widerruf einer erteilten Einwilligung gemäß Art. 7 Abs. 3 DSGVO",
    ],
    after: [
      "Der Widerruf einer Einwilligung berührt nicht die Rechtmäßigkeit der aufgrund der Einwilligung bis zum Widerruf erfolgten Verarbeitung.",
      "Wenn eine Verarbeitung auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO erfolgt, haben Sie unter den gesetzlichen Voraussetzungen das Recht, aus Gründen, die sich aus Ihrer besonderen Situation ergeben, Widerspruch gegen die Verarbeitung einzulegen.",
      "Zur Ausübung Ihrer Rechte können Sie sich jederzeit an die oben angegebenen Kontaktdaten wenden.",
    ],
  },
  {
    title: "Beschwerderecht bei einer Aufsichtsbehörde",
    paragraphs: [
      "Sie haben gemäß Art. 77 DSGVO das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren, wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten gegen die DSGVO verstößt.",
    ],
  },
  {
    title: "Datensicherheit",
    paragraphs: [
      "Ich setze angemessene technische und organisatorische Maßnahmen ein, um personenbezogene Daten gegen Verlust, Manipulation, Missbrauch und unbefugten Zugriff zu schützen.",
      "Die Datenübertragung zwischen Ihrem Browser und meiner Website erfolgt verschlüsselt. Eine vollständige Sicherheit elektronischer Datenübertragungen kann jedoch nicht garantiert werden.",
    ],
  },
  {
    title: "Stand und Änderungen",
    paragraphs: [
      "Ich passe diese Datenschutzerklärung an, wenn Änderungen der eingesetzten Dienste, der Datenverarbeitung oder der rechtlichen Rahmenbedingungen dies erforderlich machen.",
      "Stand: Dezember 2026",
    ],
  },
];

export default function DatenschutzDe() {
  return (
    <PrivacyDocument
      lang="de"
      title="Datenschutzerklärung"
      tocLabel="Inhaltsverzeichnis"
      intro={INTRO}
      sections={SECTIONS}
    />
  );
}
