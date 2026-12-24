import type { MethodNotion } from '../registry';

const say = {
  think: "Cherche d'abord dans ta tête…",
  toTen: 'Complète le plus grand nombre à 10.',
  addRest: "Ajoute ce qu'il reste.",
  addUnits: 'Additionne les unités.',
  addTens: 'Additionne les dizaines.',
  putTenBack: 'Remets la dizaine.',
  putUnitsBack: 'Remets les unités.',
  fromLargest: 'Pars du plus grand nombre et avance.',
  nextTen: "Va jusqu'à la dizaine suivante.",
  addRoundAbove: 'Ajoute le nombre rond juste au-dessus.',
  takeExtra: 'Enlève ce que tu as mis en trop.',
  addRoundBelow: 'Ajoute le nombre rond juste en dessous.',
  addOne: 'Ajoute encore 1.',
  addParts: 'Additionne les morceaux.',
  keepHundreds: 'Garde les centaines et écris le reste à droite.',
  zeroForTens: 'Pas de dizaine ? Mets un 0 à sa place.',
  downToTen: "Descends jusqu'à la dizaine.",
  takeRest: "Enlève ce qu'il reste à enlever.",
  countUp: 'Cherche combien ajouter au petit pour arriver au grand.',
  takeUnits: 'Enlève seulement les unités.',
  breakTen: 'Casse une dizaine et enlève à 10.',
  takeTens: 'Enlève les dizaines.',
  addTensBack: 'Ajoute les dizaines qui restent.',
  takeRoundAbove: 'Enlève le nombre rond juste au-dessus.',
  giveBack: 'Tu as trop enlevé : rends la différence.',
  takeRoundBelow: 'Enlève le nombre rond juste en dessous.',
  takeOne: 'Enlève encore 1.',
  splitHundreds: 'Sépare les centaines du reste.',
  removeRest: 'Enlève le reste : seules les centaines restent.',
  timesTens: 'Multiplie les dizaines.',
  timesUnits: 'Multiplie les unités.',
  double: 'Prends le double.',
  doubleAgain: 'Encore le double.',
  forgetZero: 'Oublie le 0 un instant.',
  putZeroBack: 'Remets le 0.',
  times10: 'Multiplie par 10.',
  times100: 'Multiplie par 100.',
  half: 'Prends la moitié.',
  halfAgain: 'Encore la moitié.',
  halfIsTimes5: "Prends-en la moitié : c'est fois 5.",
  timesRound: 'Multiplie par le nombre rond juste à côté.',
  onceTooMany: "Tu l'as compté une fois de trop : enlève-le.",
  onceMissing: 'Il manque une fois : ajoute-le.',
  middle: "Trouve le nombre du milieu et l'écart.",
  squareMiddle: 'Calcule le carré du milieu.',
  takeGapSquare: "Enlève le carré de l'écart.",
  easyMultiple: 'Prends un grand morceau facile à diviser.',
  divideRest: "Divise ce qu'il reste.",
  divide10: 'Divise par 10.',
  divide100: 'Divise par 100.',
  lookUnits: 'Regarde les unités : complète à 10.',
  sameJump: "C'est le même bond pour le nombre entier.",
  jumpToTen: "Va d'abord jusqu'à 10.",
  tenMore: 'Ajoute 10 pour arriver à 20.',
  addJumps: 'Additionne tes bonds.',
  countInTens: 'Compte en dizaines, sans les 0.',
  nextHundred: "Va jusqu'à la centaine suivante.",
  lastJump: "Un dernier bond jusqu'au but.",
  toNine: 'Complète ce chiffre à 9.',
  lastToTen: 'Complète le dernier chiffre à 10.',
  readDigits: "Lis les chiffres trouvés, dans l'ordre.",
  halfHundreds: 'Prends la moitié des centaines.',
  halfTens: 'Prends la moitié des dizaines.',
  halfUnits: 'Prends la moitié des unités.',
  writeZero: 'Écris un 0 à la fin.',
  writeTwoZeros: 'Écris deux 0 à la fin.',
  productFirst: 'Commence par la multiplication.',
  parenthesesFirst: 'Commence par les parenthèses.',
  finish: 'Termine le calcul.',
  minusNegative: "Enlever un négatif, c'est ajouter.",
  sameSigns: 'Même signe : additionne sans regarder les signes.',
  keepSign: 'Garde le signe commun.',
  oppositeSigns: 'Signes contraires : enlève le petit au grand, sans les signes.',
  strongerSign: 'Mets le signe du nombre le plus loin de 0.',
  addZero: 'Ajouter 0 ne change rien.',
  cancel: "Deux nombres opposés s'annulent.",
  addOpposite: "Soustraire, c'est ajouter l'opposé.",
  withoutSigns: 'Calcule sans les signes.',
  positive: 'Même signe : le résultat est positif.',
  negative: 'Signes contraires : le résultat est négatif.',
  inverseDivide: "Fais l'inverse : divise.",
  checkProduct: 'Vérifie avec la multiplication.',
  undoConstant: "Fais passer le nombre seul de l'autre côté, avec l'opération inverse.",
  undoCoefficient: 'Divise par le nombre devant x.',
  gatherX: 'Rassemble les x du côté où il y en a le plus.',
  replaceX: 'Remplace x par sa valeur et multiplie.',
  writeEquation: "Écris l'équation.",
  divideByBottom: 'Divise par le nombre du bas.',
  timesTop: 'Multiplie par le nombre du haut.',
  tenPercent: "10 %, c'est diviser par 10.",
  fiftyPercent: "50 %, c'est la moitié.",
  twentyFivePercent: "25 %, c'est la moitié de la moitié.",
  fivePercent: "5 %, c'est la moitié de 10 %.",
  twentyPercent: "20 %, c'est le double de 10 %.",
  seventyFivePercent: "75 %, c'est 50 % et 25 %.",
  firstFactors: 'Commence par deux facteurs.',
  sameFactorAgain: 'Multiplie encore par le même nombre.',
  landmark: 'Pars de ce repère, à connaître par cœur.',
  closestMultiple: 'Cherche le plus grand multiple qui ne dépasse pas.',
  gapIsRemainder: "L'écart, c'est le reste.",
  euclid: 'Divise le grand par le petit et garde le reste.',
  euclidAgain: 'Recommence avec le petit et le reste.',
  euclidEnd: 'Plus de reste : le PGCD est le dernier diviseur.',
};

export type Say = keyof typeof say;

export interface LessonTexts {
  say: Record<Say, string>;
  why: Record<MethodNotion, string>;
}

export const fr: LessonTexts = {
  say,
  why: {
    addition_within_20:
      "10 est ton meilleur ami : ajouter à 10, c'est facile. Alors passe toujours par lui.",
    addition_round_tens:
      'Quand tu ajoutes 20, 30 ou 50, seules les dizaines changent. Les unités ne bougent pas.',
    addition_bridging_ten:
      "Arrête-toi d'abord à la dizaine, comme sur une marche. Ensuite, le calcul est facile.",
    addition_above_round:
      "11, 21 ou 31, c'est un nombre rond et encore 1. Fais-le en deux petits bonds.",
    addition_two_digits:
      'Découpe les nombres : les dizaines ensemble, les unités ensemble. Puis réunis tout.',
    addition_place_value:
      'Rien à calculer ici ! Chaque chiffre a sa place : centaines, dizaines, unités.',
    subtraction_within_20:
      "Regarde les nombres avant de calculer. Passe par 10, ou compte l'écart s'ils sont proches.",
    subtraction_round_tens:
      'Quand tu enlèves 20, 30 ou 50, seules les dizaines changent. Les unités ne bougent pas.',
    subtraction_bridging_ten:
      "Pas assez d'unités ? Descends d'abord à la dizaine, puis enlève ce qu'il reste.",
    subtraction_near_round:
      "Enlever 9, c'est pénible. Enlever 10, c'est facile ! Mais c'est un peu trop : il faut rendre 1, ou 2 si tu enlèves 8.",
    subtraction_above_round:
      "11, 21 ou 31, c'est un nombre rond et encore 1. Enlève le nombre rond, puis 1.",
    subtraction_place_value:
      "Ce que tu enlèves est déjà écrit dans le nombre. Il suffit de l'effacer !",
    multiplication_decomposition: "23, c'est 20 et 3. Multiplie chaque morceau, puis réunis-les.",
    multiplication_by_4_or_8:
      "Fois 4, c'est le double du double. Fois 8, c'est le double encore une fois.",
    multiplication_by_round_tens: "40, c'est 4 fois 10. Fais ta table, puis remets le 0.",
    multiplication_by_5: "5, c'est la moitié de 10. Et fois 10, c'est très facile !",
    multiplication_by_15: "15, c'est 10 et 5. Et 5, c'est la moitié de 10.",
    multiplication_by_25:
      "25, c'est un quart de 100. Fais fois 100, puis prends deux fois la moitié.",
    multiplication_by_50: "50, c'est la moitié de 100. Fais fois 100, puis prends la moitié.",
    multiplication_near_round:
      "Fois 9, c'est presque fois 10. Fois 19, c'est presque fois 20. Il y a juste une fois de trop.",
    multiplication_above_round:
      "Fois 11, c'est fois 10, et encore une fois. Pareil pour 21, 31 ou 101.",
    difference_of_squares:
      '19 et 21 sont à la même distance de 20. Leur produit est donc tout proche de 20 × 20.',
    division_decomposition:
      'Découpe le nombre en deux morceaux faciles à diviser, puis réunis les résultats.',
    division_by_4_or_8:
      "Diviser par 4, c'est prendre la moitié de la moitié. Par 8, encore une fois la moitié.",
    division_by_5:
      "Diviser par 10, c'est plus facile que par 5. Prends le double, puis divise par 10.",
    division_by_25_or_50:
      "Transforme le diviseur en 100 : 50 × 2 ou 25 × 4. Fais pareil avec l'autre nombre.",
    complement_to_20:
      "Tu connais les amis de 10 : 3 et 7, 6 et 4… Ils t'aident aussi pour aller à 20.",
    complement_to_next_ten:
      'Pour aller à la dizaine, seules les unités comptent. Pense aux amis de 10.',
    complement_round_tens:
      "30 + 50, c'est comme 3 + 5, mais en dizaines. Si le but est loin, passe par la centaine.",
    complement_to_next_hundred: "Avance en deux bonds : d'abord la dizaine, puis la centaine.",
    complement_to_next_thousand:
      'Lis le nombre de gauche à droite. Complète chaque chiffre à 9, et le dernier à 10. Les 0 de la fin restent des 0.',
    halves_by_splitting:
      'Découpe le nombre en centaines, dizaines et unités. Prends la moitié de chaque morceau.',
    multiplication_by_power_of_10:
      "Fois 10, chaque chiffre devient 10 fois plus grand et avance d'une place. Fois 100, il avance de deux.",
    operation_priority:
      "On ne calcule pas toujours de gauche à droite. Les parenthèses d'abord, puis la multiplication, et enfin le reste.",
    relative_addition: 'Imagine un ascenseur. Un nombre positif monte, un nombre négatif descend.',
    relative_subtraction:
      "Pas besoin d'une nouvelle règle : transforme la soustraction en addition.",
    relative_operation_priority:
      'La multiplication passe toujours en premier. Ensuite, attention aux signes.',
    relative_multiplication:
      'Il y a deux questions simples : combien, et quel signe ? Réponds à une question à la fois.',
    relative_division: 'Pour les signes, la division suit la même règle que la multiplication.',
    missing_factor:
      '5 × ? = 35 veut dire : combien de fois 5 dans 35 ? La division donne la réponse.',
    equation_one_step:
      'Une équation est une balance. Pour trouver x, défais le calcul des deux côtés.',
    equation_two_steps:
      "Défais les calculs dans l'ordre inverse : d'abord le nombre seul, puis celui devant x.",
    equation_both_sides:
      "Rassemble d'abord tous les x du même côté. Après, c'est une équation que tu sais résoudre.",
    quarter_of_quantity: "Un quart, c'est la moitié de la moitié.",
    fraction_of_quantity:
      'Le nombre du bas dit en combien de parts on coupe. Celui du haut dit combien de parts on prend.',
    percentage_of_quantity:
      'Retiens deux repères : 10 % et 50 %. Tu retrouves les autres à partir de là.',
    powers:
      "Le petit nombre en haut dit combien de fois on écrit le facteur. 3⁴, c'est 3 × 3 × 3 × 3, et pas 3 × 4 !",
    euclidean_remainder:
      "Le reste, c'est ce qui dépasse du plus grand multiple. Il est toujours plus petit que le diviseur.",
    gcd: 'Le PGCD est le plus grand nombre qui divise les deux. Il divise aussi le reste : on peut donc travailler avec des nombres plus petits.',
    function_image:
      'Une fonction est une machine : tu donnes x, elle fait le calcul. Remplace x par le nombre.',
    function_antecedent: "Ici, tu connais le résultat et tu cherches x. C'est une équation !",
  },
};
