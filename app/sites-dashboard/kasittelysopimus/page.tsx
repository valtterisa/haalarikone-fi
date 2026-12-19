import { LegalPage, ProviderLine } from '@/components/sites-dashboard/legal/legal-page';
import { SITES_LEGAL } from '@/lib/sites-legal';

export const metadata = { title: 'Henkilötietojen käsittelysopimus · Haalarikone Sites' };

// Draft (GDPR art. 28): see lib/sites-legal.ts (review before launch).
export default function SitesDpaPage() {
  return (
    <LegalPage title="Henkilötietojen käsittelysopimus">
      <p>
        Tämä sopimus on osa Haalarikone Sitesin{' '}
        <a
          href="/sites-dashboard/ehdot"
          className="font-semibold text-green underline-offset-4 hover:underline"
        >
          käyttöehtoja
        </a>{' '}
        ja täyttää EU:n yleisen tietosuoja-asetuksen (GDPR) 28 artiklan vaatimukset.
      </p>

      <h2>1. Osapuolet ja roolit</h2>
      <ul>
        <li>
          <strong>Rekisterinpitäjä:</strong> sivuston omistava yhdistys (asiakas).
        </li>
        <li>
          <strong>Henkilötietojen käsittelijä:</strong> <ProviderLine />.
        </li>
      </ul>

      <h2>2. Käsittelyn kohde, luonne ja tarkoitus</h2>
      <p>
        Käsittelijä tallentaa, säilyttää ja julkaisee henkilötietoja, joita asiakas lisää
        sivustolleen, ainoastaan sivuston tuottamiseksi ja näyttämiseksi.
      </p>
      <ul>
        <li>
          <strong>Rekisteröidyt:</strong> hallituksen jäsenet, yhteyshenkilöt ja muut henkilöt,
          joiden tietoja asiakas sivustolle lisää.
        </li>
        <li>
          <strong>Tietoryhmät:</strong> nimet, roolit, kuvat, yhteystiedot ja muu asiakkaan
          sivustolle kirjoittama sisältö.
        </li>
        <li>Arkaluonteisia tietoja (GDPR 9 art.) ei tule tallentaa palveluun.</li>
        <li>
          <strong>Kesto:</strong> asiakassuhteen ajan ja sen jälkeen kohdan 8 mukaisesti.
        </li>
      </ul>

      <h2>3. Käsittelijän velvollisuudet</h2>
      <ol>
        <li>
          Käsittelee tietoja vain asiakkaan dokumentoitujen ohjeiden mukaisesti; palvelun käyttö ja
          asetukset ovat näitä ohjeita.
        </li>
        <li>Varmistaa, että tietoja käsittelevät henkilöt ovat sitoutuneet salassapitoon.</li>
        <li>
          Toteuttaa asianmukaiset tekniset ja organisatoriset suojatoimet (GDPR 32 art.), kuten
          salatut yhteydet, käyttöoikeuksien rajaamisen ja julkaisuversioiden eriyttämisen
          luonnoksista.
        </li>
        <li>
          Avustaa asiakasta rekisteröityjen oikeuksien toteuttamisessa sekä vaikutustenarvioinneissa
          kohtuullisessa laajuudessa.
        </li>
        <li>
          Ilmoittaa asiakkaalle tietoturvaloukkauksesta ilman aiheetonta viivytystä ja viimeistään
          48 tunnin kuluessa sen havaitsemisesta.
        </li>
        <li>
          Antaa asiakkaalle tiedot, joita tarvitaan tämän sopimuksen noudattamisen osoittamiseen.
        </li>
      </ol>

      <h2>4. Alihankkijat</h2>
      <p>Asiakas antaa yleisen ennakkoluvan seuraavien alikäsittelijöiden käyttöön:</p>
      <ul>
        {SITES_LEGAL.subProcessors.map((s) => (
          <li key={s.name}>
            <strong>{s.name}</strong> – {s.purpose} ({s.location})
          </li>
        ))}
      </ul>
      <p>
        Ilmoitamme uusista alikäsittelijöistä omistajille vähintään 30 päivää etukäteen. Asiakkaalla
        on oikeus vastustaa muutosta ja irtisanoa palvelu.
      </p>

      <h2>5. Siirrot EU:n ja ETA:n ulkopuolelle</h2>
      <p>
        Mikäli tietoja siirretään EU:n tai ETA:n ulkopuolelle, siirto perustuu Euroopan komission
        tietosuojan riittävyyttä koskevaan päätökseen (EU–US Data Privacy Framework) tai komission
        vakiosopimuslausekkeisiin.
      </p>

      <h2>6. Julkinen sisältö</h2>
      <p>
        Asiakkaan julkaisema sivusto on julkisesti nähtävissä ja hakukoneiden indeksoitavissa, ellei
        asiakas toisin valitse. Asiakas vastaa siitä, että sillä on peruste julkaista sivustolla
        näkyvät henkilötiedot.
      </p>

      <h2>7. Rekisteröityjen pyynnöt</h2>
      <p>
        Jos rekisteröity ottaa yhteyttä suoraan käsittelijään, ohjaamme pyynnön asiakkaalle. Asiakas
        voi itse muokata ja poistaa sivuston tietoja editorissa.
      </p>

      <h2>8. Tietojen palauttaminen ja poistaminen</h2>
      <p>
        Asiakas voi ladata kaikki tiedot ja poistaa sivuston asetuksista. Sopimuksen päättyessä
        tiedot poistetaan, kun asiakas poistaa sivuston, tai viimeistään 90 päivän kuluttua palvelun
        päättymisestä. Varmuuskopioista tiedot poistuvat viimeistään 30 päivän kuluessa poistosta.
      </p>

      <h2>9. Voimassaolo</h2>
      <p>
        Sopimus on voimassa niin kauan kuin käsittelijä käsittelee asiakkaan henkilötietoja.
        Ristiriitatilanteissa tämä sopimus menee käyttöehtojen edelle henkilötietojen käsittelyn
        osalta.
      </p>
    </LegalPage>
  );
}
