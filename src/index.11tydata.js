// JSON-LD de l'accueil, alimenté par site.json : WebSite (nom du site dans Google) et ExerciseGym (la box).
// Le layout les ajoute au @graph de la page. Jamais d'AggregateRating ni de Review.
export default {
  eleventyComputed: {
    jsonld: data => {
      const base = data.env.baseUrl;
      return [
        {
          '@type': 'WebSite',
          '@id': base + '/#website',
          url: base + '/',
          name: data.site.nom,
          alternateName: ['CrossFit Xmile', data.site.nomLong],
          inLanguage: 'fr-BE',
          publisher: { '@id': base + '/#box' },
        },
        {
          '@type': 'ExerciseGym',
          '@id': base + '/#box',
          name: data.site.nom,
          url: base + '/',
          logo: base + data.imgUrl({ src: 'logo-orange.png', widths: [512], format: 'png' }),
          image: base + data.imgUrl({ src: 'groupe-membres.jpg', widths: [1200] }),
          telephone: data.site.telephone,
          email: data.site.email,
          address: {
            '@type': 'PostalAddress',
            streetAddress: data.site.adresse.rue,
            postalCode: data.site.adresse.codePostal,
            addressLocality: data.site.adresse.ville,
            addressCountry: data.site.adresse.paysCode,
          },
          hasMap: data.site.googleFiche,
          openingHoursSpecification: data.site.ouverture.map(o => ({
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: o.schemaJours,
            opens: o.ouvre,
            closes: o.ferme,
          })),
          sameAs: [data.site.instagram, data.site.facebook],
        },
      ];
    },
  },
};
