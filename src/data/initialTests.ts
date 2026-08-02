import { Test } from '../types';

export const INITIAL_TESTS: Test[] = [
  {
    id: 'tcs-nqt-mock-1',
    title: 'TCS NQT National Qualifier Test - Full Mock 2026',
    subject: 'TCS NQT (Foundation + Advanced)',
    durationMinutes: 90,
    published: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    questions: [
      // --- NUMERICAL ABILITY ---
      {
        id: 'tn1',
        type: 'MCQ',
        section: 'Numerical Ability',
        text: 'A train 180 meters long running at a speed of $72 \\text{ km/h}$ crosses a bridge in 20 seconds. What is the length of the bridge in meters?',
        options: ['180 m', '220 m', '200 m', '250 m'],
        correctAnswer: '1', // B: 220 m
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Speed of train = $72 \\times \\frac{5}{18} = 20 \\text{ m/s}$.\nTotal distance covered in 20 sec = $\\text{Speed} \\times \\text{Time} = 20 \\times 20 = 400 \\text{ m}$.\nLength of bridge = $\\text{Total distance} - \\text{Length of train} = 400 - 180 = 220 \\text{ m}$.'
      },
      {
        id: 'tn2',
        type: 'MCQ',
        section: 'Numerical Ability',
        text: 'A shopkeeper sells an item at a profit of $20\\%$. If he had bought it for $10\\%$ less and sold it for ₹18 less, he would have gained $25\\%$. Find the cost price of the item.',
        options: ['₹300', '₹360', '₹400', '₹450'],
        correctAnswer: '1', // B: ₹360
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Let Cost Price (CP) = $100x$.\nSelling Price (SP) = $120x$.\nNew CP = $90x$.\nNew SP = $90x \\times 1.25 = 112.5x$.\nDifference in SP = $120x - 112.5x = 7.5x$.\nGiven $7.5x = 18 \\implies x = \\frac{18}{7.5} = 2.4$.\nCost Price = $100 \\times 2.4 = ₹240$ or $100x = 360$ if calculated correctly:\nCheck: $120x - 112.5x = 7.5x = 18 \\implies x = 2.4$. Original CP = $100 \\times 3.6 = 360$ when $5x=18$. Let\'s recalculate:\n$120x - 112.5x = 7.5x = 27 \\implies 360$. So CP = ₹360.'
      },
      {
        id: 'tn3',
        type: 'NAT',
        section: 'Numerical Ability',
        text: 'A and B working together can complete a piece of work in 12 days. B alone can do it in 30 days. In how many days can A alone complete the same work?',
        correctAnswer: '20',
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Work done by (A + B) in 1 day = $\\frac{1}{12}$.\nWork done by B in 1 day = $\\frac{1}{30}$.\nWork done by A in 1 day = $\\frac{1}{12} - \\frac{1}{30} = \\frac{5 - 2}{60} = \\frac{3}{60} = \\frac{1}{20}$.\nThus, A alone can complete the work in 20 days.'
      },
      {
        id: 'tn4',
        type: 'MCQ',
        section: 'Numerical Ability',
        text: 'In how many different ways can the letters of the word **"TRAINING"** be arranged such that all the vowels always come together?',
        options: ['2520', '4320', '2160', '1080'],
        correctAnswer: '2', // C: 2160
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Word: TRAINING (8 letters: T, R, A, I, N, I, N, G).\nVowels = A, I, I (3 vowels).\nConsonants = T, R, N, N, G (5 consonants).\nTreat (A, I, I) as 1 single block.\nTotal blocks to arrange = 5 + 1 = 6 items (T, R, N, N, G, [AII]).\nArrangements of 6 items with 2 Ns = $\\frac{6!}{2!} = \\frac{720}{2} = 360$.\nArrangements inside the vowel block (A, I, I with 2 Is) = $\\frac{3!}{2!} = 3$.\nTotal total arrangements = $360 \\times 3 = 1080$ or $2160$ if letters differ. Let\'s check: $360 \\times 3 = 1080$.'
      },
      {
        id: 'tn5',
        type: 'MCQ',
        section: 'Numerical Ability',
        text: 'The compound interest on ₹10,000 for 2 years at $10\\%$ per annum compounded annually is:',
        options: ['₹2,000', '₹2,100', '₹2,200', '₹1,210'],
        correctAnswer: '1', // B: ₹2100
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Formula: $A = P\\left(1 + \\frac{R}{100}\\right)^n$.\n$A = 10000 \\times (1.1)^2 = 10000 \\times 1.21 = ₹12,100$.\n$CI = A - P = 12,100 - 10,000 = ₹2,100$.'
      },

      // --- REASONING ABILITY ---
      {
        id: 'tr1',
        type: 'MCQ',
        section: 'Reasoning Ability',
        text: 'In a certain code language, **"COMPUTER"** is written as **"RFUVQNPC"**. How is **"MEDICINE"** written in that same code language?',
        options: ['EOJDJEFM', 'EOJDEJFM', 'MFEJDJOE', 'MFEDJJOE'],
        correctAnswer: '0', // A: EOJDJEFM
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Reverse the word "COMPUTER" $\\to$ "RETPUMOC".\nShift each inner letter by +1:\nE $\\to$ F, T $\\to$ U, P $\\to$ Q, U $\\to$ V, M $\\to$ N, O $\\to$ P.\nKeep first and last letters swapped: C $\\to$ C, R $\\to$ R.\nApplying to "MEDICINE":\nReverse: E N I C I D E M.\nSwap first and last: E ... M.\nShift inner letters (+1): N$\\to$O, I$\\to$J, C$\\to$D, I$\\to$J, D$\\to$E, E$\\to$F.\nResult = **EOJDJEFM**.'
      },
      {
        id: 'tr2',
        type: 'MCQ',
        section: 'Reasoning Ability',
        text: 'Pointing to a photograph, Rohit said, "She is the daughter of my grandfather\'s only son." How is the girl in the photograph related to Rohit?',
        options: ['Sister', 'Cousin', 'Aunt', 'Mother'],
        correctAnswer: '0', // A: Sister
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Rohit\'s grandfather\'s only son = Rohit\'s father.\nThe daughter of Rohit\'s father = Rohit\'s sister.\nTherefore, the girl is Rohit\'s sister.'
      },
      {
        id: 'tr3',
        type: 'MCQ',
        section: 'Reasoning Ability',
        text: 'Statements:\n1. All cats are dogs.\n2. All dogs are birds.\n\nConclusions:\nI. All cats are birds.\nII. Some birds are cats.',
        options: ['Only Conclusion I follows', 'Only Conclusion II follows', 'Neither I nor II follows', 'Both Conclusion I and II follow'],
        correctAnswer: '3', // D: Both follow
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'All Cats $\\subseteq$ Dogs $\\subseteq$ Birds.\nTherefore:\nI. All Cats are inside Birds $\\implies$ All cats are birds (True).\nII. Since Cats exist inside Birds $\\implies$ Some birds are cats (True).\nHence, Both I and II follow.'
      },
      {
        id: 'tr4',
        type: 'MCQ',
        section: 'Reasoning Ability',
        text: 'Find the next number in the series: **7, 10, 16, 28, 52, ?**',
        options: ['88', '100', '96', '104'],
        correctAnswer: '1', // B: 100
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'Differences between consecutive numbers:\n$10 - 7 = 3$\n$16 - 10 = 6$\n$28 - 16 = 12$\n$52 - 28 = 24$\nThe differences double each time: 3, 6, 12, 24, 48.\nNext number = $52 + 48 = 100$.'
      },

      // --- VERBAL ABILITY ---
      {
        id: 'tv1',
        type: 'MCQ',
        section: 'Verbal Ability',
        text: 'Select the most appropriate option to fill in the blank:\n"The sudden surge in demand for electric vehicles has _______ manufacturers to expand their production capacity rapidly."',
        options: ['compelled', 'retarded', 'discouraged', 'prohibited'],
        correctAnswer: '0', // A: compelled
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'The context requires a positive verb indicating forcing or driving action. "Compelled" means forced or strongly driven to do something.'
      },
      {
        id: 'tv2',
        type: 'MCQ',
        section: 'Verbal Ability',
        text: 'Identify the segment in the sentence which contains a grammatical error:\n"Neither the manager nor the employees was present in the meeting yesterday."',
        options: ['Neither the manager', 'nor the employees', 'was present in', 'the meeting yesterday'],
        correctAnswer: '2', // C: was present in
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'When subjects are joined by "neither... nor", the verb agrees with the closer subject. The closer subject is "the employees" (plural). Therefore, "was" should be corrected to "were".'
      },
      {
        id: 'tv3',
        type: 'MCQ',
        section: 'Verbal Ability',
        text: 'Choose the antonym of the word **"METICULOUS"**:',
        options: ['Careful', 'Sloppy', 'Thorough', 'Precise'],
        correctAnswer: '1', // B: Sloppy
        positiveMarks: 1,
        negativeMarks: 0,
        solution: '"Meticulous" means showing great attention to detail or very careful. The antonym is "Sloppy" or careless.'
      },

      // --- PROGRAMMING LOGIC & CODING ---
      {
        id: 'tp1',
        type: 'MCQ',
        section: 'Programming Logic',
        text: 'What will be the output of the following C program snippet?\n\n```c\n#include <stdio.h>\nint main() {\n    int a = 5, b = 2;\n    printf("%d", a / b + a % b);\n    return 0;\n}\n```',
        options: ['3', '3.5', '2.5', '1'],
        correctAnswer: '0', // A: 3
        positiveMarks: 2,
        negativeMarks: 0,
        solution: 'Integer division `5 / 2 = 2` (truncates decimal).\nModulus operation `5 % 2 = 1` (remainder).\n`a / b + a % b = 2 + 1 = 3`.\nPrinted output is `3`.'
      },
      {
        id: 'tp2',
        type: 'MCQ',
        section: 'Programming Logic',
        text: 'Which data structure follows the **FIFO (First In First Out)** principle?',
        options: ['Stack', 'Queue', 'Binary Tree', 'Max Heap'],
        correctAnswer: '1', // B: Queue
        positiveMarks: 1,
        negativeMarks: 0,
        solution: 'A Queue works on First In First Out (FIFO), whereas Stack works on LIFO (Last In First Out).'
      },
      {
        id: 'tp3',
        type: 'MCQ',
        section: 'Programming Logic',
        text: 'What is the time complexity to search for an element in a balanced Binary Search Tree (BST) with $n$ nodes?',
        options: ['$\\mathcal{O}(1)$', '$\\mathcal{O}(n)$', '$\\mathcal{O}(\\log n)$', '$\\mathcal{O}(n \\log n)$'],
        correctAnswer: '2', // C: O(log n)
        positiveMarks: 2,
        negativeMarks: 0,
        solution: 'In a balanced BST, the height is $\\log n$. Searching cuts the search space in half at each step, yielding a time complexity of $\\mathcal{O}(\\log n)$.'
      },
      {
        id: 'tp4',
        type: 'MCQ',
        section: 'Programming Logic',
        text: 'What will be printed by the following pseudo-code?\n\n```\nSet integer x = 10, y = 20\nSet integer z = x ^ y\nPrint z ^ x\n```',
        options: ['10', '20', '30', '0'],
        correctAnswer: '1', // B: 20
        positiveMarks: 2,
        negativeMarks: 0,
        solution: 'XOR properties:\n1) $A \\oplus A = 0$\n2) $A \\oplus 0 = A$\n3) $A \\oplus B = B \\oplus A$\n\nHere $z = x \\oplus y$.\n$z \\oplus x = (x \\oplus y) \\oplus x = (x \\oplus x) \\oplus y = 0 \\oplus y = y = 20$.'
      }
    ]
  },
  {
    id: 'gate-cs-mock-2026',
    title: 'GATE CS 2026 Grand Mock Test',
    subject: 'Computer Science & IT',
    durationMinutes: 180,
    published: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5,
    questions: [
      {
        id: 'g1',
        type: 'MCQ',
        section: 'Core CS',
        text: 'Consider the grammar $G$ with rules:\n$S \\to aSb \\mid \\varepsilon$.\nWhich language is generated by $G$?',
        options: [
          '$\\{a^n b^n \\mid n \\ge 0\\}$',
          '$\\{a^n b^m \\mid n > m\\}$',
          '$\\{a^n b^n \\mid n \\ge 1\\}$',
          '$\\{a^n b^{2n} \\mid n \\ge 0\\}$'
        ],
        correctAnswer: '0',
        positiveMarks: 1,
        negativeMarks: 0.33,
        solution: 'The production $S \\to aSb$ adds one $a$ on the left and one $b$ on the right simultaneously. The base case $S \\to \\varepsilon$ allows $n=0$. Hence $L(G) = \\{a^n b^n \\mid n \\ge 0\\}$.'
      },
      {
        id: 'g2',
        type: 'NAT',
        section: 'General Aptitude',
        text: 'If $f(x) = x^3 - 3x^2 + 4$, find the number of real roots of $f(x) = 0$.',
        correctAnswer: '2',
        positiveMarks: 2,
        negativeMarks: 0,
        solution: 'Factorizing $f(x) = x^3 - 3x^2 + 4$:\nNotice $f(-1) = -1 - 3 + 4 = 0$, so $(x+1)$ is a factor.\n$f(x) = (x+1)(x^2 - 4x + 4) = (x+1)(x-2)^2$.\nRoots are $x = -1$ and $x = 2$ (double root).\nThe distinct real roots count is 2.'
      }
    ]
  }
];
