/* 애착유형 한 장 — 다국어 콘텐츠 사전 (EN · JA · 中文)
 * - questions: 24문항 (app.js 의 ITEMS 와 같은 순서·같은 뜻)
 * - types: 네 유형 해설 (안정형·불안형·회피형·혼란형)
 * 한국어(ko) 원문은 app.js 와 index.html 에 그대로 두고, 번역이 없을 때 fallback 으로 쓴다.
 */
(function () {
  'use strict';
  var I18N = window.AttachmentI18n;
  if (!I18N) return;

  I18N.addDict({
    en: {
      questions: [
        'If the other person’s reply is later than usual, I keep checking my phone, wondering why.',
        'When the other person asks about my deeper feelings, I feel pressured about how much to share.',
        'If the other person seems upset, I check on them first, wondering whether I did something wrong.',
        'Even when something hard happens, I tend to sort it out alone rather than open up to the other person.',
        'Even if the other person’s reply comes late, I just wonder what’s up and don’t worry much.',
        'The closer a relationship gets, the more time I need on my own.',
        'If I feel the relationship drifting even a little, I reach out to get reassurance.',
        'When the other person expresses affection often, I’m grateful but sometimes feel a little weighed down.',
        'Seeing the other person get close to someone else bothers me for no clear reason.',
        'When things are hard, I tend to honestly ask for help.',
        'I often suddenly wonder, “Does this person really like me?”',
        'Rather than talk over a worry, I tend to just say “It’s fine” and move on.',
        'After an argument, I want to make up first, afraid the other person might leave me.',
        'When someone wants to lean on me a lot, I want to keep some distance.',
        'Even if a relationship cools for a while, I feel at ease knowing it will be okay.',
        'After an argument, I prefer to cool off alone for a while rather than talk it out.',
        'If I share my feelings and the response is lukewarm, that moment replays in my head all day.',
        'When the other person tries to manage the details of my daily life, I sometimes feel suffocated.',
        'When the other person is busy and out of touch, I wonder whether they are pulling away from me.',
        'I trust that the other person will accept me as I am, even when I show my vulnerable side.',
        'If the other person suddenly pushes back a plan, I worry they don’t value me as much.',
        'When I feel my feelings deepening, I start noticing the other person’s flaws for no reason.',
        'Even after a long time alone, I don’t get restless worrying about the relationship.',
        'Leaning on someone close feels natural to me.'
      ],
      types: {
        secure: {
          name: 'Secure',
          axes: 'Low anxiety · Low avoidance',
          shortDesc: 'Being close or apart both feel comfortable to me.',
          tagline: 'You can move between closeness and distance with ease.',
          me: 'In close relationships, you came out as the Secure type. Trusting and leaning on the other person feels natural, and when a reply is a little late you can tell yourself “It’s probably nothing” and relax. You speak honestly about your feelings and wishes while also considering the other person’s side. After a disagreement, you believe the relationship can become good again, and you have the strength to settle your emotions and then talk things through.',
          strengths: [
            'You can trust and lean on others without it feeling heavy',
            'You speak your feelings honestly while staying calm',
            'You have the strength to repair the relationship after a disagreement'
          ],
          cautions: [
            'Being secure, you may brush off the other person’s anxious signals as “needless worry”',
            'Because you cope well alone, you may ask for help late when things get hard'
          ],
          tips: [
            'Today, tell someone close one thing you are grateful for in a single sentence',
            'If the other person looks low, start with “That must have been hard” before trying to fix it'
          ]
        },
        anxious: {
          name: 'Anxious',
          axes: 'High anxiety · Low avoidance',
          shortDesc: 'I want to check in often and worry about being left.',
          tagline: 'Wanting to be close makes me want to check in again and again.',
          me: 'In close relationships, you came out as the Anxious type. You often check whether things are going well, and small changes in a reply or tone easily shake how you feel. The thought “Does this person like me?” may come up, and it also means you treasure the relationship deeply. Still, when the urge for reassurance grows, you may ask the other person again and again or let worries grow on your own.',
          strengths: [
            'You notice the other person’s mood and small changes better than anyone',
            'You reach out first and make an effort for the relationship',
            'You don’t hide your affection and express it openly'
          ],
          cautions: [
            'When a reply is late or the tone shifts, you easily imagine the worst on your own',
            'When the need for reassurance grows, the other person can feel pressed'
          ],
          tips: [
            'When anxiety rises, write it down once: “Is what I imagine actually fact?”',
            'Before asking for reassurance, say how you feel first: “I’m feeling a little anxious right now”'
          ]
        },
        avoidant: {
          name: 'Avoidant',
          axes: 'Low anxiety · High avoidance',
          shortDesc: 'The closer things get, the more I want some distance.',
          tagline: 'The closer things get, the more I look for a breath of space alone.',
          me: 'In close relationships, you came out as the Avoidant type. Time alone feels comfortable, and opening up deeply or leaning on someone feels awkward. You have strong self-reliance and try to sort hard things out yourself, and you tend to stay calm without being swept up by emotions. Still, if you quietly put distance between you just as things get close, the other person may feel “this person is keeping me away”.',
          strengths: [
            'You sort things out well on your own and have the strength to stand on your own',
            'You judge calmly without being swept up by emotion',
            'You respect each other’s space and don’t tie people down'
          ],
          cautions: [
            'The wish for distance whenever things get close can be taken by the other person as rejection',
            'You tend to handle hardship alone and can lose the person beside you'
          ],
          tips: [
            'Today, honestly bring up one small feeling with the other person',
            'When you need time alone, say “It’s not that I dislike you—I just need a little time to sort things out”'
          ]
        },
        fearful: {
          name: 'Fearful',
          axes: 'High anxiety · High avoidance',
          shortDesc: 'I want to get close, but closeness makes me anxious.',
          tagline: 'I want to come close, yet closeness makes me anxious.',
          me: 'In close relationships, you came out as the Fearful type. The wish to be deeply close and the wish to keep your distance for fear of being hurt rise together. So you may move closer and then pull back again and again, or regret opening up right after you do. Having both feelings means you truly want the relationship and at the same time are being careful.',
          strengths: [
            'You have a delicate sensitivity and eye for people and relationships',
            'Because you know hurt well, you empathize deeply with others’ pain',
            'You value relationships, so your feelings swing wide and are sincere'
          ],
          cautions: [
            'Moving closer and pulling back again and again can tire both you and the other person',
            'When anxious, you easily feel urged to end the relationship on impulse'
          ],
          tips: [
            'When your feelings surge, put off replying or deciding and look again a day later',
            'Tell someone you trust honestly: “I want to be close, but I’m scared”'
          ]
        }
      }
    },
    ja: {
      questions: [
        '相手の返信がいつもより遅いと、理由が気になってスマホを何度も確認してしまう。',
        '相手が私の本音を深く聞いてくると、どこまで話せばいいのか負担に感じる。',
        '相手が不機嫌そうに見えると、自分が何か悪いことをしたのかと思って先に様子をうかがう。',
        'つらいことがあっても、相手に打ち明けるより一人で整理するほうだ。',
        '相手からの連絡が遅れても、何かあったのかなと思うだけで、あまり気にならない。',
        '関係が近づくほど、一人の時間がもっと必要になる。',
        '関係が少し遠ざかる感じがすると、確かめたくてつい連絡してしまう。',
        '相手がいつも愛情を表してくれるのはありがたいけれど、少し負担に感じることもある。',
        '相手が他の人と仲良くしているのを見ると、なんとなく気になってしまう。',
        'つらいときは、素直に助けてほしいと言うほうだ。',
        '「私のこと、好きなのかな？」という考えがふと浮かぶことがよくある。',
        '悩みを相談するより、「大丈夫」と言ってやり過ごすほうだ。',
        'けんかの後は、相手に離れていかれそうで、自分から先に仲直りしたくなる。',
        '自分にたくさん頼ろうとする人を見ると、距離を置きたくなる。',
        '関係がしばらくぎくしゃくしても、また大丈夫になると思えて安心する。',
        'けんかの後は、話し合って解くより、一人で時間を置いて冷ますほうだ。',
        '気持ちを伝えたのに反応がいまひとつだと、その場面が一日中頭に浮かぶ。',
        '相手が私の日常まで細かく気にかけようとすると、息苦しくなることがある。',
        '相手が忙しくて連絡が減ると、私から離れようとしているのではないかと考えてしまう。',
        '弱いところを見せても、相手はありのままの私を受け入れてくれると信じている。',
        '相手が急に約束を延ばすと、自分をそれほど大事に思っていないのではないかと心配になる。',
        '気持ちが深まっていくのを感じると、なぜか相手の欠点ばかり目に入る。',
        '一人で過ごす時間が長くても、関係への心配で気持ちが乱れることはない。',
        '近しい人に寄りかかることは、私にとって自然なことだ。'
      ],
      types: {
        secure: {
          name: '安定型',
          axes: '不安 低め · 回避 低め',
          shortDesc: '近さも距離も心地よく感じられます。信頼と表現が自然です。',
          tagline: '近さも距離も、心地よく行き来できます。',
          me: '身近な関係で安定型と出ました。相手を信じて寄りかかるのが自然で、連絡が少し途切れても「たぶん大丈夫」と気持ちを落ち着けられます。自分の気持ちや望みを素直に伝えながら、相手の立場も一緒に見るほうです。けんかの後も関係はまた良くなると思えるので、気持ちを整理してから話し合って解く力があります。',
          strengths: [
            '相手を信じて寄りかかることに負担がない',
            '気持ちを素直に伝えながらも、落ち着きを失わない',
            'けんかの後に関係を修復する力がある'
          ],
          cautions: [
            '安定しているぶん、相手の不安なサインを「余計な心配」と軽く流しやすい',
            '一人でもうまく耐えられるので、つらいときに助けを求めるのが遅くなることがある'
          ],
          tips: [
            '今日は身近な人に感謝していることを一つ、一文で伝えてみる',
            '相手が落ち込んで見えたら、解決より先に「つらかったね」の一言をかける'
          ]
        },
        anxious: {
          name: '不安型',
          axes: '不安 高め · 回避 低め',
          shortDesc: '何度も確かめたくなり、見捨てられるのではと心配します。',
          tagline: 'そばにいたくて、何度も確かめたくなってしまう。',
          me: '身近な関係で不安型と出ました。関係がうまく続いているかよく確かめ、連絡や言い方の小さな変化にも気持ちが揺れやすいほうです。「自分を好きなのかな？」と思うことがあっても、それだけ関係を大切にし、深く愛しているという意味です。ただ、確かめたい気持ちが大きくなると、相手に何度も聞いたり、一人で心配を膨らませたりすることがあります。',
          strengths: [
            '相手の気分や小さな変化を誰よりもよく気づく',
            '関係のために自分から先に歩み寄り努力する',
            '好きな気持ちを隠さず表す'
          ],
          cautions: [
            '返信が遅い、言い方が違うだけで、一人で悪いほうに想像しやすい',
            '確かめたい気持ちが大きくなると、相手が息苦しくなることがある'
          ],
          tips: [
            '不安が上がったときは「今、自分が想像したことは事実か？」と一度書いてみる',
            '確かめを尋ねる前に「今ちょっと不安なんだ」と自分の気分から話してみる'
          ]
        },
        avoidant: {
          name: '回避型',
          axes: '不安 低め · 回避 高め',
          shortDesc: '近づくほど距離を取りたくなります。',
          tagline: '近づくほど、一人の息つぎを求めてしまう。',
          me: '身近な関係で回避型と出ました。一人の時間が心地よく、本音を深く見せたり誰かに寄りかかったりするのが照れくさいと感じます。つらいことも自分で整理しようとする自立心が強く、感情に流されず落ち着きを保つほうです。ただ、心が近づく瞬間に負担を感じてそっと距離を取ると、相手は「自分を遠ざけている」と感じることがあります。',
          strengths: [
            '一人でもよく整理し、自分を支える力がある',
            '感情に流されず落ち着いて判断する',
            'お互いの空間を尊重し、しばらない'
          ],
          cautions: [
            '近づくたびに距離を取りたくなる気持ちを、相手は拒絶と受け取りかねない',
            'つらくても一人で解決しようとして、そばの人を逃しやすい'
          ],
          tips: [
            '今日は小さな本音を一つ、相手に素直に口に出してみる',
            '一人になりたいときは「嫌いだからではなく、少し整理する時間が必要なんだ」と伝える'
          ]
        },
        fearful: {
          name: '混乱型',
          axes: '不安 高め · 回避 高め',
          shortDesc: '近づきたいのに、近づくと不安になります。',
          tagline: '近づきたいのに、近づくほど不安になってしまう。',
          me: '身近な関係で混乱型と出ました。誰かと深く近づきたい気持ちと、近づくほど傷つくのではと距離を取りたい気持ちが一緒に上がってきます。だから近づいては引いたりを繰り返したり、本音を見せた後に後悔したりもします。この二つの気持ちが一緒にあるのは、関係を心から望みながら同時に用心しているという意味です。',
          strengths: [
            '人や関係に対する感受性と観察眼が繊細',
            '傷つきをよく知っているから、他の人の痛みにも深く共感する',
            '関係を大切にするからこそ、行き来する気持ちが大きく真剣'
          ],
          cautions: [
            '近づいて引くことを繰り返すと、相手も自分も疲れてしまう',
            '不安なときは衝動的に関係を終わりにしたくなる気持ちが起きやすい'
          ],
          tips: [
            '気持ちが揺れたときは返信や決断を先延ばしにして、一日後にまた見る',
            '信頼できる人に「近づきたいけど怖いんだ」と素直に話してみる'
          ]
        }
      }
    },
    zh: {
      questions: [
        '对方的回复比平时晚，我就会好奇原因，不停地看手机。',
        '对方深入追问我的内心想法时，我会觉得有压力，不知道该说到什么程度。',
        '对方看起来心情不好，我就会想是不是自己做错了什么，先小心翼翼地试探。',
        '就算遇到难事，我也倾向于自己消化，而不是向对方倾诉。',
        '对方联系晚了，我也只是想想是不是有事，并不会太放在心上。',
        '关系越亲近，我就越需要独处的时间。',
        '一旦感觉关系有点疏远，我就想确认一下，忍不住主动联系。',
        '对方经常表达爱意，我很感激，但有时也会觉得有点负担。',
        '看到对方和别人走得近，我会莫名地在意。',
        '遇到困难时，我比较会坦率地说出来，请别人帮忙。',
        '“对方真的喜欢我吗？”这种念头常常突然冒出来。',
        '比起商量烦恼，我往往说一句“没关系”就带过去。',
        '吵架之后，我害怕对方会离开我，会想先和解。',
        '看到想很依赖我的人，我就想拉开一点距离。',
        '就算关系暂时有些疏远，我也相信会好起来，心里是安的。',
        '吵架之后，比起谈开来解决，我更喜欢独自冷静一段时间。',
        '我表达了心意，对方的反应却不太热情时，那个画面一整天都会在脑海里回放。',
        '对方连我的日常都想细细照管时，我有时会觉得喘不过气。',
        '对方一忙起来联系变少，我就会想是不是在慢慢疏远我。',
        '我相信，就算露出脆弱的一面，对方也会如实地接纳我。',
        '对方突然推迟约定，我会担心是不是没把我那么当回事。',
        '一旦感觉感情在加深，我就会莫名地开始注意对方的缺点。',
        '就算独处的时间很长，我也不会因为担心关系而心烦意乱。',
        '依靠亲近的人，对我来说是很自然的事。'
      ],
      types: {
        secure: {
          name: '安全型',
          axes: '焦虑低 · 回避低',
          shortDesc: '亲近和保持距离都很自在，信任和表达都很自然。',
          tagline: '亲近也好，保持距离也好，都能自在地来去。',
          me: '在亲近的关系里，你呈现出安全型。信任并依靠对方对你来说很自然，对方回复慢了一点，你也能想着“大概没什么”而放下心。你会坦诚说出自己的感受和愿望，同时也会顾及对方的立场。吵架之后，你相信关系还会好起来，有先整理好情绪再通过对话解决的力量。',
          strengths: [
            '信任并依靠对方时没有负担',
            '坦诚表达感情，同时保持从容',
            '吵架之后有修复关系的力量'
          ],
          cautions: [
            '因为自己比较安心，容易把对方的不安信号当成“多余的担心”轻轻带过',
            '因为一个人也能撑得住，难的时候可能会很晚才开口求助'
          ],
          tips: [
            '今天试着用一句话对亲近的人说一件感谢的事',
            '对方看起来低落时，先别急着解决，先说一句“你一定很难受吧”'
          ]
        },
        anxious: {
          name: '焦虑型',
          axes: '焦虑高 · 回避低',
          shortDesc: '总想确认，担心被抛弃。',
          tagline: '想待在你身边，所以总想一次次确认。',
          me: '在亲近的关系里，你呈现出焦虑型。你会常常留意关系是否顺利，对方回复或语气的细小变化也容易让你心里动摇。就算冒出“对方喜欢我吗？”的念头，也意味着你同样珍惜这段关系、深深在意。只是当想被确认的心情变大时，你可能会反复追问对方，或一个人把担心越放越大。',
          strengths: [
            '比任何人都更能察觉对方的情绪和细微变化',
            '为了关系愿意先走近、先努力',
            '不隐藏喜欢的心情，会表达出来'
          ],
          cautions: [
            '回复稍晚或语气一变，就容易独自往坏处想',
            '想被确认的心情变大时，可能让对方喘不过气'
          ],
          tips: [
            '不安涌上来时，先写一句：“我现在想象的，是事实吗？”',
            '开口确认之前，先说说自己的心情：“我现在有点不安”'
          ]
        },
        avoidant: {
          name: '回避型',
          axes: '焦虑低 · 回避高',
          shortDesc: '越亲近，越想拉开距离。',
          tagline: '越亲近，越想找一个只属于自己的呼吸空间。',
          me: '在亲近的关系里，你呈现出回避型。独处的时间很自在，深入袒露内心或依靠别人会让你觉得别扭。你有很强的自立心，难事也想自己理清，往往不被情绪带着走，能保持冷静。只是当心一靠近，你感到有负担而悄悄拉开距离时，对方可能会觉得“是在把我推远”。',
          strengths: [
            '一个人也能理得清，有支撑自己的力量',
            '不被情绪裹挟，能冷静判断',
            '尊重彼此的空间，不束缚对方'
          ],
          cautions: [
            '每次亲近就想拉开距离的心情，可能被对方当成拒绝',
            '再难也想自己解决，容易错过身边的人'
          ],
          tips: [
            '今天试着对对方坦诚说出一个细小的心里话',
            '想独处时，告诉对方：“不是讨厌你，只是需要一点时间整理”'
          ]
        },
        fearful: {
          name: '混乱型',
          axes: '焦虑高 · 回避高',
          shortDesc: '想靠近，可一靠近就不安。',
          tagline: '想走近，却又在靠近时变得不安。',
          me: '在亲近的关系里，你呈现出混乱型。想和某个人深深靠近的心，和越靠近越怕受伤而想保持距离的心会一起涌上来。所以你可能会靠近又后退，反复来回，或在袒露心声之后又后悔。这两种心情同时存在，说明你真心想要这段关系，同时也正小心地保护自己。',
          strengths: [
            '对人和关系的感受力与观察力很细腻',
            '因为懂得受伤，所以也能深深共情别人的痛',
            '正因为珍惜关系，心里的来回才又大又真'
          ],
          cautions: [
            '靠近又后退地反复，可能让你和对方都很累',
            '不安时容易冲动地想把关系结束掉'
          ],
          tips: [
            '心里起伏时，先把回复或决定往后推一推，一天后再看',
            '对信得过的人坦诚说：“我想靠近，可是很怕”'
          ]
        }
      }
    }
  });
})();
