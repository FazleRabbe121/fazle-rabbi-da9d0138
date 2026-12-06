export interface ExamQuestionItem {
  levelIndex: number; // 0=A1 .. 5=C2
  skill: 'Grammar' | 'Vocabulary' | 'Reading' | 'Listening';
  question: string;
  options: [string, string, string, string]; // index 0 is always the correct answer in source bank
  extra?: {
    p?: string;
    say?: string;
  };
}

export const ENGLISH_EXAM_QUESTIONS: ExamQuestionItem[] = [
  {
    levelIndex: 0,
    skill: 'Grammar',
    question: 'She ___ a teacher.',
    options: ['is', 'are', 'am', 'be'],
  },
  {
    levelIndex: 0,
    skill: 'Grammar',
    question: 'I ___ coffee every morning.',
    options: ['drink', 'drinks', 'drinking', 'drunk'],
  },
  {
    levelIndex: 0,
    skill: 'Vocabulary',
    question: 'The opposite of “big” is ___.',
    options: ['small', 'long', 'tall', 'heavy'],
  },
  {
    levelIndex: 0,
    skill: 'Grammar',
    question: 'There ___ two books on the table.',
    options: ['are', 'is', 'am', 'be'],
  },
  {
    levelIndex: 0,
    skill: 'Listening',
    question: 'How old is Anna?',
    options: ['20', '18', '22', '12'],
    extra: { say: 'My name is Anna. I am twenty years old. I live in London.' },
  },
  {
    levelIndex: 1,
    skill: 'Grammar',
    question: 'Yesterday I ___ to the market.',
    options: ['went', 'go', 'goes', 'gone'],
  },
  {
    levelIndex: 1,
    skill: 'Grammar',
    question: 'He is taller ___ his brother.',
    options: ['than', 'then', 'that', 'as'],
  },
  {
    levelIndex: 1,
    skill: 'Vocabulary',
    question: 'I need to ___ a ticket for the train.',
    options: ['buy', 'do', 'speak', 'wear'],
  },
  {
    levelIndex: 1,
    skill: 'Reading',
    question: 'Why does Tom walk to work?',
    options: ['The bus is expensive', 'He likes football', 'He starts at 5 p.m.', 'He has no job'],
    extra: {
      p: 'Tom gets up at 6 a.m. He walks to work because the bus is expensive. He finishes at 5 p.m. and plays football with friends.',
    },
  },
  {
    levelIndex: 1,
    skill: 'Listening',
    question: 'When is the meeting?',
    options: ['Thursday at 3:30', 'Wednesday at 3:30', 'Thursday at 2:30', 'Wednesday at 3:00'],
    extra: { say: 'The meeting is on Thursday at half past three, not Wednesday.' },
  },
  {
    levelIndex: 2,
    skill: 'Grammar',
    question: 'If it rains tomorrow, we ___ at home.',
    options: ['will stay', 'would stay', 'stayed', 'stay'],
  },
  {
    levelIndex: 2,
    skill: 'Grammar',
    question: 'I have lived here ___ 2015.',
    options: ['since', 'for', 'from', 'during'],
  },
  {
    levelIndex: 2,
    skill: 'Vocabulary',
    question: 'She was very ___ when she heard the good news.',
    options: ['excited', 'exciting', 'excite', 'excitement'],
  },
  {
    levelIndex: 2,
    skill: 'Reading',
    question: 'What is one disadvantage of working from home?',
    options: ['Workers may feel lonely', 'It costs more time', 'Pay is lower', 'Offices close'],
    extra: {
      p: 'Many people now work from home. This saves commuting time, but some workers feel lonely and find it hard to separate work from personal life.',
    },
  },
  {
    levelIndex: 2,
    skill: 'Listening',
    question: 'Why didn’t the speaker call earlier?',
    options: ['The phone battery died', 'He forgot', 'He was busy', 'He had no number'],
    extra: { say: 'I’d have called you earlier, but my phone battery died.' },
  },
  {
    levelIndex: 3,
    skill: 'Grammar',
    question: 'I wish I ___ more time to prepare yesterday.',
    options: ['had had', 'have', 'would have', 'had'],
  },
  {
    levelIndex: 3,
    skill: 'Grammar',
    question: 'By the time we arrived, the film ___.',
    options: [
      'had already started',
      'already started',
      'has already started',
      'was already starting',
    ],
  },
  {
    levelIndex: 3,
    skill: 'Vocabulary',
    question: 'The company decided to ___ the project due to lack of funding.',
    options: ['abandon', 'abolish', 'abstain', 'absorb'],
  },
  {
    levelIndex: 3,
    skill: 'Reading',
    question: 'Who criticised the policy, and why?',
    options: [
      'Small businesses, fearing high costs',
      'Environmental groups, saying it was weak',
      'Consumers, fearing higher prices',
      'The government, over delays',
    ],
    extra: {
      p: 'Although the new policy was welcomed by environmental groups, it drew criticism from small businesses, who argued that compliance costs would outweigh any long-term benefits.',
    },
  },
  {
    levelIndex: 3,
    skill: 'Grammar',
    question: 'She suggested ___ a taxi to avoid the traffic.',
    options: ['taking', 'to take', 'take', 'took'],
  },
  {
    levelIndex: 4,
    skill: 'Grammar',
    question: 'Not only ___ late, but he also forgot the documents.',
    options: ['did he arrive', 'he arrived', 'he did arrive', 'arrived he'],
  },
  {
    levelIndex: 4,
    skill: 'Vocabulary',
    question: 'His speech was so ___ that nobody could understand the main point.',
    options: ['convoluted', 'concise', 'lucid', 'explicit'],
  },
  {
    levelIndex: 4,
    skill: 'Grammar',
    question: 'Had I known about the delay, I ___ earlier.',
    options: ['would have left', 'would leave', 'will have left', 'had left'],
  },
  {
    levelIndex: 4,
    skill: 'Reading',
    question: 'What does the writer suggest about the author’s prose?',
    options: [
      'It seems simple but hides irony',
      'It is plainly written and shallow',
      'It is full of obvious jokes',
      'It is difficult to read at all',
    ],
    extra: {
      p: 'The author’s prose, while ostensibly straightforward, conceals layers of irony that only emerge upon rereading.',
    },
  },
  {
    levelIndex: 4,
    skill: 'Listening',
    question: 'What happened to the proposal?',
    options: ['It was approved narrowly', 'It was rejected', 'It was postponed', 'It was withdrawn'],
    extra: {
      say: 'Notwithstanding the committee’s reservations, the proposal was ratified by a narrow margin.',
    },
  },
  {
    levelIndex: 5,
    skill: 'Vocabulary',
    question:
      'The politician’s remarks were deliberately ___, leaving room for multiple interpretations.',
    options: ['equivocal', 'emphatic', 'candid', 'vehement'],
  },
  {
    levelIndex: 5,
    skill: 'Grammar',
    question: 'Scarcely ___ the door when the phone began to ring.',
    options: ['had she opened', 'she had opened', 'did she open', 'she opened'],
  },
  {
    levelIndex: 5,
    skill: 'Vocabulary',
    question:
      'The new rules have had a ___ effect on small manufacturers, gradually undermining their viability.',
    options: ['pernicious', 'propitious', 'perfunctory', 'peripheral'],
  },
  {
    levelIndex: 5,
    skill: 'Reading',
    question: 'What does the writer claim about the metaphor?',
    options: [
      'It is essential to the argument’s structure',
      'It is merely decorative',
      'It is confusing to readers',
      'It is borrowed from another poet',
    ],
    extra: {
      p: 'Far from being a mere ornament, the metaphor in her poem serves as the load-bearing structure of the entire argument.',
    },
  },
  {
    levelIndex: 5,
    skill: 'Grammar',
    question: 'Were it not for her intervention, the negotiations ___ collapsed.',
    options: ['would have', 'will have', 'had', 'would'],
  },
];
