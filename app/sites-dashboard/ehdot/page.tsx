import { LegalPage, ProviderLine } from '@/components/sites-dashboard/legal/legal-page';

export const metadata = { title: 'Käyttöehdot · Haalarikone Sites' };

// Draft: see lib/sites-legal.ts (review before launch).
export default function SitesTermsPage() {
  return (
    <LegalPage title="Käyttöehdot">
      <h2>1. Palvelu ja osapuolet</h2>
      <p>
        Haalarikone Sites (”palvelu”) on verkkosivupalvelu opiskelijajärjestöille ja muille
        yhdistyksille. Palvelun tarjoaa <ProviderLine />. Ehdot hyväksyy yhdistyksen puolesta
        sivuston luova käyttäjä (”asiakas”). Käyttäjä vakuuttaa, että hänellä on oikeus toimia
        yhdistyksen puolesta.
      </p>

      <h2>2. Tili, jäsenet ja omistajuus</h2>
      <ul>
        <li>Jokaisella sivustolla on yksi omistaja ja tarvittava määrä muokkaajia.</li>
        <li>
          Omistaja voi kutsua ja poistaa muokkaajia sekä siirtää omistajuuden toiselle jäsenelle,
          esimerkiksi hallituskauden vaihtuessa.
        </li>
        <li>Jokainen vastaa tunnuksensa salasanan suojaamisesta.</li>
        <li>
          Jos tunnukseen ei saada yhteyttä, voimme yhdistyksen pyynnöstä ja riittävän selvityksen
          jälkeen siirtää sivuston yhdistyksen nimeämälle henkilölle.
        </li>
      </ul>

      <h2>3. Vahvistus ja julkaiseminen</h2>
      <p>
        Sivustot julkaistaan Haalarikoneen osoitteessa. Ennen ensimmäistä julkaisua tarkistamme,
        että käyttäjä edustaa yhdistystä. Voimme hylätä vahvistuksen, jos edustusoikeutta ei voida
        varmistaa.
      </p>

      <h2>4. Sisältö ja vastuu</h2>
      <p>
        Asiakas vastaa sivuston sisällöstä ja siitä, että sillä on oikeudet julkaisemiinsa
        teksteihin, kuviin ja henkilötietoihin. Sisällön oikeudet säilyvät asiakkaalla; asiakas
        antaa meille oikeuden tallentaa ja näyttää sisältöä palvelun tuottamiseksi.
      </p>
      <p>Palvelussa ei saa julkaista:</p>
      <ul>
        <li>lainvastaista, syrjivää tai toisen oikeuksia loukkaavaa sisältöä</li>
        <li>huijauksia, tietojenkalastelua tai haittaohjelmia</li>
        <li>sisältöä, jolla esiinnytään toisena yhdistyksenä, yrityksenä tai henkilönä</li>
        <li>toisten henkilötietoja ilman perustetta</li>
      </ul>

      <h2>5. Väärinkäytökset ja käytöstä poistaminen</h2>
      <p>
        Jokaisen sivuston alalaidassa on linkki väärinkäytösilmoitukseen. Voimme poistaa sivuston
        julkisesta käytöstä viipymättä, jos sitä käytetään huijaukseen tai se rikkoo näitä ehtoja
        tai lakia. Ilmoitamme poistosta ja sen syystä omistajalle sähköpostitse, ellei laki tai
        väärinkäytöksen torjunta estä sitä.
      </p>

      <h2>6. Maksut</h2>
      <p>
        Palvelun hinnat ja laskutus kerrotaan palvelun hinnastossa. Julkaiseminen edellyttää
        aktiivista pakettia. Jos maksu viivästyy, sivusto voidaan poistaa julkisesta käytöstä;
        sisältö säilyy, ja sivusto palautuu, kun maksu on suoritettu.
      </p>

      <h2>7. Oma domain</h2>
      <p>
        Asiakas vastaa oman domaininsa rekisteröinnistä, uusimisesta ja DNS-asetuksista. Palvelu
        hoitaa domainin HTTPS-varmenteen niin kauan kuin domain osoittaa palveluun.
      </p>

      <h2>8. Tietojen vienti ja sivuston poistaminen</h2>
      <p>
        Omistaja voi milloin tahansa ladata sivuston kaikki tiedot ja poistaa sivuston pysyvästi
        asetuksista. Poistettua sivustoa ei voi palauttaa. Varmuuskopioista tiedot poistuvat
        viimeistään 30 päivän kuluessa.
      </p>

      <h2>9. Palvelun saatavuus ja vastuunrajoitus</h2>
      <p>
        Pyrimme pitämään palvelun jatkuvasti saatavilla, mutta emme takaa keskeytyksetöntä
        toimintaa. Vastuumme rajoittuu enintään asiakkaan viimeisen 12 kuukauden aikana palvelusta
        maksamaan määrään, eikä kata välillisiä vahinkoja. Rajoitus ei koske tahallisesti tai
        törkeällä huolimattomuudella aiheutettua vahinkoa.
      </p>

      <h2>10. Henkilötiedot</h2>
      <p>
        Käsittelemme sivustolle tallennettuja henkilötietoja asiakkaan lukuun{' '}
        <a
          href="/sites-dashboard/kasittelysopimus"
          className="font-semibold text-green underline-offset-4 hover:underline"
        >
          henkilötietojen käsittelysopimuksen
        </a>{' '}
        mukaisesti. Käyttäjätilien tietoja käsittelemme Haalarikoneen tietosuojaselosteen
        mukaisesti.
      </p>

      <h2>11. Ehtojen muuttaminen</h2>
      <p>
        Ilmoitamme olennaisista muutoksista omistajille sähköpostitse vähintään 30 päivää ennen
        niiden voimaantuloa. Palvelun käytön jatkaminen tarkoittaa uusien ehtojen hyväksymistä.
      </p>

      <h2>12. Sovellettava laki</h2>
      <p>
        Ehtoihin sovelletaan Suomen lakia. Erimielisyydet pyritään ratkaisemaan ensin
        neuvottelemalla; muutoin ne ratkaistaan palveluntarjoajan kotipaikan käräjäoikeudessa.
      </p>
    </LegalPage>
  );
}
