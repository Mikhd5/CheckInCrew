(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STORAGE_KEY = 'checkincrew-product-v2';
  const LEGACY_PROFILE_NAME = 'checkincrew-profile-name';
  const LEGACY_PROFILE_HANDLE = 'checkincrew-profile-handle';
  const LEGACY_LANGUAGE = 'checkincrew-language';
  const LEGACY_THEME = 'checkincrew-theme';

  const photos = {
    Reading: 'https://images.pexels.com/photos/6550479/pexels-photo-6550479.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Activity: 'https://images.pexels.com/photos/4804023/pexels-photo-4804023.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Wellness: 'https://images.pexels.com/photos/33743597/pexels-photo-33743597.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Lifestyle: 'https://images.pexels.com/photos/35962927/pexels-photo-35962927.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Creativity: 'https://images.pexels.com/photos/4224422/pexels-photo-4224422.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Learning: 'https://images.pexels.com/photos/6550479/pexels-photo-6550479.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Vocabulary: 'https://images.pexels.com/photos/14814060/pexels-photo-14814060.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Focus: 'https://images.pexels.com/photos/34804003/pexels-photo-34804003/free-photo-of-modern-workspace-with-laptop-and-code-display.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
    Crew: 'https://images.pexels.com/photos/39976590/pexels-photo-39976590/free-photo-of-team-building-exercise-with-cooperative-hands.jpeg?auto=compress&cs=tinysrgb&w=1400&h=900&dpr=1'
  };

  const categoryIcons = {
    Activity: 'i-walk', Learning: 'i-book', Wellness: 'i-water',
    Lifestyle: 'i-sun', Creativity: 'i-pen'
  };

  const uk = {
    workspace:'РОБОЧИЙ ПРОСТІР', today:'Сьогодні', explore:'Огляд', create:'Створити', createChallenge:'Створити челендж',
    crew:'Команда', profile:'Профіль', betterTogether:'Разом легше', inviteFriends:'Маленькі обіцянки легше виконувати, коли поруч є свої люди.',
    inviteCrew:'Запросити команду', previewSaved:'Демо · збережено на цьому пристрої', yourProfile:'Твій профіль', yourSpace:'ТВОЯ ПРОСТІР',
    account:'Акаунт', signIn:'Увійти', signOut:'Вийти', accountConnected:'Акаунт підключено',
    authWithGoogle:'Продовжити з Google', authWithFacebook:'Продовжити з Facebook', authWithApple:'Продовжити з Apple',
    authContinueOr:'АБО ПРОДОВЖИТИ З ПОШТОЮ', authProviderNotConfigured:'Цей спосіб входу ще не налаштований у Supabase. Спочатку додай Client ID та Secret провайдера в налаштуваннях Authentication.',
    authEyebrow:'ТВІЙ CHECKINCREW АКАУНТ', authWelcome:'З поверненням!', authWelcomeCopy:'Увійди, щоб зберегти свій профіль у CheckInCrew.',
    authCreateTitle:'Створи акаунт', authCreateCopy:'Приєднуйся до команди та зберігай свій профіль.',
    authTabSignIn:'Увійти', authTabSignUp:'Реєстрація', authEmail:'Електронна пошта', authPassword:'Пароль',
    authName:'Як до тебе звертатися?', authNewPassword:'Новий пароль', authForgot:'Забув пароль?', authSendReset:'Надіслати посилання',
    authBackToSignIn:'Повернутися до входу', authSubmitSignIn:'Увійти', authSubmitSignUp:'Створити акаунт',
    authPasswordRule:'Щонайменше 8 символів.', authLegal:'Продовжуючи, ти погоджуєшся з нашими Умовами та Політикою приватності.',
    authConfigTitle:'Потрібно підключити Supabase', authConfigCopy:'Додай Project URL і Publishable key у файл supabase-config.js. Після цього вхід та реєстрація запрацюють.',
    authSdkMissing:'Не вдалося завантажити Supabase SDK. Перевір підключення до інтернету та онови сторінку.',
    authCheckEmail:'Перевір пошту — надіслали лист для підтвердження акаунта.',
    authResetSent:'Якщо акаунт із цією адресою існує, на пошту надійде посилання для відновлення пароля.',
    authPasswordUpdated:'Пароль оновлено. Тепер можеш користуватися акаунтом.',
    authSignedIn:'Ти успішно увійшов.', authSignedOut:'Ти вийшов з акаунта на цьому пристрої.',
    authGenericError:'Не вдалося виконати дію. Перевір дані та спробуй ще раз.',
    authProfileError:'Акаунт підключено, але профіль не завантажився. Перевір SQL-схему Supabase.',
    authSignedInAs:'Ти увійшов як', authLocalDataNote:'Акаунт підключено. Поки що челенджі, відмітки та Stories у цій версії залишаються на цьому пристрої.',
    previewOnlyNote:'Профіль і демодані зберігаються на цьому пристрої. Увійди, щоб підключити акаунт.',
    
    preview:'ДЕМО', letsMake:'Зробімо сьогодні', count:'особливим.', todayLead:'Маленький прогрес разом із людьми, які тебе підтримують.',
    yourCrewIsHere:'ТВОЯ КОМАНДА ПОРУЧ', showUpTogether:'Будь поруч із собою.<br><span>І будь поруч з командою.</span>',
    heroCopy:'Обери одну невелику обіцянку на сьогодні. Твої люди поруч, щоб підтримати тебе.',
    findAChallenge:'Знайти челендж', inviteFriendsShort:'Запросити друзів', yourMomentum:'ТВІЙ РУХ', smallWinsCount:'Маленькі перемоги мають значення',
    currentStreak:'Поточна серія', checkinsThisWeek:'Відмітки цього тижня', activeChallenges:'Активні челенджі',
    crewPosition:'Місце в команді', keepItGoing:'Продовжуй у тому ж дусі', oneDayAtATime:'Крок за кроком',
    keepShowingUp:'Не зупиняйся', goodCompany:'Разом рухатися легше', todayFocus:'ФОКУС НА СЬОГОДНІ',
    yourChallenges:'Твої челенджі', viewAll:'Переглянути всі', freshStart:'Почати ніколи не пізно.',
    noChallenges:'Знайди челендж або створи власний разом із друзями.', exploreChallenges:'Переглянути челенджі',
    yourWeek:'ТВІЙ ТИЖДЕНЬ', consistencyLooksGood:'Твоя регулярність зростає', dailyCheckins:'Щоденні відмітки',
    crewPulse:'ПУЛЬС КОМАНДИ', goodThingsHappen:'Разом виходить краще', active:'АКТИВНІ',
    seeYourCrew:'Переглянути команду', littleReminder:'МАЛЕНЬКЕ НАГАДУВАННЯ',
    nudgeText:'Регулярність — це не ідеальність. Це вміння повертатися.',
    weeklyMission:'МІСІЯ ТИЖНЯ', activeDaysThisWeek:'активні дні цього тижня', missionIntro:'Створи власний ритм — один маленький крок за раз.',
    missionDone:'Ціль виконано! Ти вже відзначився у {days} різні дні цього тижня. Так тримати.',
    daysDone:'ДНІ', seeYourProgress:'Мій прогрес', weeklyGoal:'Твоя ціль на тиждень', weeklyGoalCopy:'Скільки днів хочеш бути активним?',
    goal3Days:'3 дні', goal4Days:'4 дні', goal5Days:'5 днів', goal6Days:'6 днів', goal7Days:'7 днів',
    popularPick:'ПОПУЛЯРНЕ', justAdded:'НОВЕ',
    findYourNext:'ЗНАЙДИ НАСТУПНУ ПЕРЕМОГУ', exploreTitle:'Знайди свій наступний челендж.',
    exploreLead:'Невеликі реалістичні цілі легше виконувати разом.', sortBy:'Сортувати', all:'Усі', activity:'Активність',
    learning:'Навчання', wellness:'Добробут', lifestyle:'Стиль життя', creativity:'Творчість',
    privateByDefault:'Приватно за замовчуванням', nothingFound:'Поки нічого не знайдено',
    tryAnotherSearch:'Спробуй інший пошук або вибери іншу категорію.', clearFilters:'Очистити фільтри',
    makeItYours:'СТВОРИ СВОЄ', createTitle:'Створи власний челендж.', createLead:'Обери одну невелику щоденну дію. Команда допоможе не зійти з дистанції.',
    simpleByDesign:'ПРОСТО І ЗРОЗУМІЛО', theBasics:'Основне', theBasicsCopy:'Дай челенджу коротку й зрозумілу назву.',
    challengeName:'Назва челенджу', nameHint:'Коротко, щоб кожен одразу зрозумів завдання.', dailyAction:'Щоденна дія',
    goalHint:'Конкретно й реалістично. Однієї дії достатньо.', shortDescription:'Короткий опис · необов’язково',
    shapeTheChallenge:'Налаштуй челендж', shapeCopy:'Вибери категорію та тривалість, яка здається досяжною.',
    category:'Категорія', duration:'Тривалість', yourCrew:'Твоя команда',
    crewPrivacyCopy:'Кожен новий челендж спочатку приватний. Запроси людей, коли будеш готовий.',
    privateChallenge:'Приватний челендж', inviteOnly:'Приєднатися можуть лише ті, кого ти запросиш.',
    default:'ЗА ЗАМОВЧУВАННЯМ', createAndContinue:'Створити челендж', createFootnote:'Ти зможеш змінити або завершити челендж пізніше.',
    private:'Приватний', makeItStick:'Щоб не зійти з дистанції', makeItStickCopy:'Хороший челендж достатньо маленький, щоб повторювати його щодня.',
    peopleMakeProgress:'ЛЮДИ ДОПОМАГАЮТЬ РУХАТИСЯ', yourCrewTitle:'Твоя команда.', crewLead:'Підтримка поруч може змінити дуже багато.',
    invite:'Запросити', yourCircle:'ТВОЄ КОЛО', betterWhenTogether:'Разом ми сильніші.',
    crewSummaryCopy:'Цінуй зусилля, а не лише фініш. Кожен рухається у власному темпі.',
    thePeople:'ЛЮДИ ПОРУЧ', crewMembers:'Учасники команди', addPeople:'Додати людей',
    friendlyCompetition:'ТРОХИ ДРУЖНЬОГО ЗМАГАННЯ', crewLeaderboard:'Таблиця команди',
    leaderboardNote:'Демо-бали показані для прикладу. У справжній версії відмітки синхронізуватимуться.',
    playTogether:'ГРАЄМО РАЗОМ', smallBreakBigBoost:'Коротка перерва — заряд енергії.', justForFun:'ПРОСТО ДЛЯ НАСТРОЮ',
    memoryMatch:'Memory Match', memoryCopy:'Швидка розминка для мозку. Знайди пари.', focusSprint:'Фокус-спринт',
    focusCopy:'Спокійний таймер для зосередженої роботи.', yourJourney:'ТВІЙ ШЛЯХ', profileTitle:'Твій прогрес — у твоєму темпі.',
    profileLead:'Кожна відмітка — обіцянка, яку ти виконав перед собою.', editProfile:'Редагувати профіль',
    crewMember:'Учасник команди', previewProfile:'ДЕМО-ПРОФІЛЬ', earnedAlongTheWay:'ЗДОБУТО НА ШЛЯХУ',
    yourAchievements:'Твої досягнення', recentSmallWins:'НЕЩОДАВНІ ПЕРЕМОГИ', recentActivity:'Остання активність',
    localDataNotice:'У демоверсії профіль і відмітки зберігаються лише на цьому пристрої. Реєстрація та синхронізація між пристроями — наступний етап.',
    madeForMomentum:'Створено для руху', helpAndFeedback:'Допомога та відгук', dailyPromise:'СЬОГОДНІШНЯ ОБІЦЯНКА',
    readyToCheckIn:'Готовий відмітитися?', optionalNote:'Додай нотатку · необов’язково',
    optionalNote:'Приватна нотатка · необов’язково', privateNoteHint:'Цю нотатку бачиш лише ти у своєму профілі.', honorSystem:'Відмітки тримаються на довірі. Ми не вимагаємо доказів.', confirmCheckin:'Підтвердити відмітку',
    makeItYourSpace:'НАЛАШТУЙ ПІД СЕБЕ', settingsTitle:'Налаштування', appearance:'Вигляд', colourTheme:'Кольорова тема',
    chooseYourLook:'Обери атмосферу свого простору.', reduceMotion:'Зменшити анімацію',
    reduceMotionCopy:'Використовувати менше переходів та анімацій.', language:'Мова', appLanguage:'Мова застосунку',
    languageCopy:'Вибір зберігається на цьому пристрої.', reminders:'Нагадування', dailyNudge:'Щоденне нагадування',
    dailyNudgeCopy:'Ненав’язливе нагадування в цій демоверсії.', crewUpdates:'Оновлення команди',
    crewUpdatesCopy:'Показувати активність у стрічці команди.', privacy:'Приватність', profileVisibility:'Видимість профілю',
    privacyLocalCopy:'Налаштування лише для демо. Серверні правила з’являться після підключення акаунтів.',
    about:'Про застосунок', aboutCopy:'CheckInCrew допомагає людям виконувати невеликі обіцянки разом. Зараз ти користуєшся інтерактивною браузерною версією.',
    installApp:'Встановити застосунок', resetPreview:'Скинути демодані', localPreview:'Локальне демо · без акаунта та оплати',
    yourPeople:'ТВОЇ ЛЮДИ', notifications:'Сповіщення',
    notificationsDemo:'Це приклади оновлень у локальній демоверсії. Реальні сповіщення підключимо після появи акаунтів і сервера.',
    welcomeTo:'ЛАСКАВО ПРОСИМО ДО', welcomeCopy:'Невелику щоденну обіцянку легше виконувати, коли твої люди поруч.',
    chooseOne:'Обери простий челендж', bringYourCrew:'Запроси своїх людей', celebrateProgress:'Радій кожному кроку',
    explorePreview:'Переглянути демо', welcomeFootnote:'Для демоверсії не потрібна реєстрація. Дані залишаються на цьому пристрої.',
    quietMomentum:'СПОКІЙНИЙ РУХ', timerCopy:'Обери час для фокусу. Дай увазі одну невелику обіцянку.',
    readyWhenYouAre:'Готовий, коли готовий.', reset:'Скинути', startFocus:'Почати фокус',
    categoryReading:'Читання', categoryActivity:'Активність', categoryWellness:'Добробут',
    categoryLifestyle:'Стиль життя', categoryCreativity:'Творчість', categoryLearning:'Навчання',
    checkIn:'Відмітитися', checkedIn:'Відмічено', details:'Деталі', joinChallenge:'Приєднатися',
    leaveChallenge:'Покинути челендж', shareChallenge:'Поділитися', reportChallenge:'Поскаржитися',
    joined:'Приєднався', days:'днів', members:'учасників', today:'Сьогодні',
    checkinDone:'Сьогодні ти вже відмітився. Гарна робота!', checkinSaved:'Відмітку збережено. Продовжуй у тому ж дусі!',
    challengeCreated:'Челендж створено у твоїй демоверсії.', editChallenge:'Редагувати челендж', editChallengeCopy:'Змінити ціль можна до першої відмітки учасника.', challengeEditLocked:'Після першої відмітки змінювати умови челенджу не можна.', challengeEditLockedAfterCheckin:'Після першої відмітки умови челенджу будуть заблоковані.', challengeUpdated:'Зміни збережено.', joinedToast:'Ти приєднався до челенджу!',
    challengeLeft:'Ти покинув цей челендж.', copied:'Текст запрошення скопійовано.',
    demoInvite:'Це демопосилання. Реальні запрошення між різними пристроями запрацюють після підключення сервера.',
    nameRequired:'Вкажи назву челенджу.', goalRequired:'Опиши щоденну дію.', profileSaved:'Профіль оновлено.',
    noBackdate:'Відмітки за минулі дні не можна додавати.', reportSaved:'Скаргу збережено лише в демоверсії.',
    kudosSent:'Підтримку надіслано!', focusStarted:'Фокус-спринт розпочався. Один крок за раз.',
    focusPaused:'Таймер на паузі.', focusFinished:'Чудова робота! Час для короткої перерви.',
    addNote:'Що допомогло тобі сьогодні?', inviteText:'Приєднуйся до моєї команди в CheckInCrew!',
    noSearch:'Нічого не знайдено за цим запитом.', popular:'Популярні', shortest:'Найкоротші', longest:'Найдовші'
  };


  Object.assign(uk, {
    'check-ins':'відміток','day streak':'днів поспіль','peopleJoined':'учасників','viewChallenge':'Переглянути челендж',
    'beTheFirst':'Стань першим учасником','checkInToday':'Відмітитися сьогодні','daysDuration':'днів',
    'peopleInCrew':'у команді','yourProgress':'твій прогрес','aboutThisChallenge':'Про челендж',
    'peopleDoingIt':'Хто бере участь','manualCheckinDisclaimer':'Відмітки тримаються на довірі. Виконання не перевіряється автоматично.',
    'joinFirst':'Спочатку приєднайся до челенджу.','youCheckedIn':'ти відмітився','sampleActivity':'приклад',
    'noRecentActivity':'Поки немає активності.','dailyCheckin':'Щоденна відмітка','totalCheckins':'Усього відміток',
    'bestStreak':'Найкраща серія','challengesJoined':'Челенджів','firstSteps':'Перший крок',
    'firstStepsCopy':'Перша щоденна відмітка','showedUp':'Ти з’явився','showedUpCopy':'П’ять відміток збережено',
    'teamPlayer':'Командний гравець','teamPlayerCopy':'Ти долучився до командного челенджу',
    'steadyWins':'Стабільність','steadyWinsCopy':'П’ять днів поспіль','miaStreak':'Мія тримає серію',
    'miaStreakCopy':'П’ятий день поспіль — підтримай її!','samInvite':'Запрошення від Сема',
    'samInviteCopy':'Сем пропонує разом рухатися більше.','crewWin':'Командна перемога',
    'crewWinCopy':'Ви вже зробили багато маленьких кроків.','yesterday':'Учора','twoDaysAgo':'Два дні тому',
    'alreadyJoined':'Ти вже учасник цього челенджу.','challengeEnded':'Челендж завершено.',
    'reportPrompt':'Що саме тебе турбує в цьому челенджі?','localOnlyReport':'У демоверсії скарга зберігається лише на цьому пристрої.',
    'sendReport':'Надіслати скаргу','close':'Закрити','copyText':'Скопіювати текст','copyManually':'Скопіюй текст вручну.',
    'kudos':'Підтримати','sendKudos':'Надіслати підтримку','blockUser':'Заблокувати','blockConfirm':'Цей учасник зникне з твоєї команди в цій демоверсії. Продовжити?','userBlocked':'Учасника заблоковано в цій демоверсії.','endChallenge':'Завершити челендж',
    'endConfirm':'Завершити цей челендж? Повернути його до активних буде неможливо.',
    'leaveConfirm':'Ти більше не бачитимеш цей челендж серед активних. Продовжити?',
    'displayName':'Ім’я для відображення','username':'Нікнейм','shortBio':'Коротко про себе',
    'profileFieldsRequired':'Вкажи ім’я та нікнейм.','cancel':'Скасувати','saveChanges':'Зберегти зміни',
    'resetConfirm':'Це видалить локальний прогрес демо. Продовжити?','savedOnDevice':'Збережено на цьому пристрої.',
    'howCheckincrewWorks':'Як працює CheckInCrew','chooseAChallenge':'Обери челендж',
    'helpChooseCopy':'Вибери невелику щоденну дію або створи власний приватний челендж.',
    'showUp':'З’являйся щодня','helpShowCopy':'Коли виконаєш дію, зроби одну відмітку за сьогодні.',
    'keepEachOtherGoing':'Підтримуйте одне одного','helpCrewCopy':'Ділися прогресом і підбадьорюй друзів. У демо ці дані локальні.',
    'helpPreviewLimit':'Це інтерактивний прототип. Реальні акаунти, синхронізація та сповіщення ще не підключені.',
    'gotIt':'Зрозуміло','putItOnHome':'Додай на головний екран',
    'installIntro':'На iPhone відкрий сайт у Safari, натисни кнопку «Поділитися», а потім «На початковий екран».',
    'installStepOne':'Відкрий цю сторінку у Safari.','installStepTwo':'Натисни «Поділитися» внизу екрана.',
    'installStepThree':'Обери «На початковий екран» і підтверди.',
    'installed':'Застосунок додано.','backOnline':'З’єднання відновлено.','offlineMode':'Ти офлайн. Доступна збережена версія.',
    'resume':'Продовжити','pause':'Пауза','startAgain':'Почати знову',
    'memoryGameIntro':'Знайди всі шість пар. Це коротка гра для перерви.',
    'pairsFound':'знайдено пар','moves':'ходів','hiddenCard':'Закрита картка',
    'memoryFinished':'Усі пари знайдені. Гарна робота!','memoryHint':'Відкривай дві картки за раз і запам’ятовуй їх.',
    'playAgain':'Зіграти ще','inviteText':'Приєднуйся до моєї команди в CheckInCrew!',
    'demoInvite':'Це демопосилання. Реальні запрошення між різними пристроями запрацюють після підключення сервера.',
    'demoReset':'Демо повернено до початкового стану.','checkinCrew':'CheckInCrew',
    'weeklyMissionFresh':'Твій тиждень починається тут. Одна маленька відмітка — і ритм уже запущено.',
    'storiesEyebrow':'СПРАВЖНІ МОМЕНТИ, СПІЛЬНИЙ ПРОГРЕС','storiesTitle':'Історії команди','stories24h':'24 ГОДИНИ','addStory':'Твоя історія',
    'takePhoto':'Зробити фото','chooseFromLibrary':'Обрати з галереї',
    'storyLimit':'Можна публікувати до 10 історій за 24 години.','storyStorageError':'Не вдалося зберегти фото на цьому пристрої. Спробуй ще раз.','storyViews':'ПЕРЕГЛЯДИ','sampleStory':'ДЕМОІСТОРІЯ · ПРИКЛАД',
    'storyFileTooLarge':'Фото завелике. Максимальний розмір — 15 МБ.','storyImageOnly':'Обери фото у форматі JPG, PNG або WebP.',
    'storyDeleteConfirm':'Цю історію буде видалено назавжди. Продовжити?','deleteStory':'Видалити історію','storyDeleted':'Історію видалено.',
    'storyOf':'ІСТОРІЯ','storyNoPhoto':'Фото недоступне. Можливо, його вже видалено.','reactionHeart':'Вподобати історію','reactionFire':'Вогонь','reactionMuscle':'Сила','reactionClap':'Оплески','shareYourMoment':'Поділися цим моментом','storyMoment':'ПОДІЛИСЯ МОМЕНТОМ','createStory':'Створи історію','storyCreateCopy':'Збережи маленьку перемогу з одного зі своїх челенджів.','choosePhoto':'Обрати фото','storyPhotoHint':'Фото сьогоднішнього моменту · JPG, PNG або WEBP','storyCaption':'Додай підпис','linkChallenge':'Пов’язати з челенджем','storyExpiryHint':'Історія зникне через 24 години. У демо вона зберігається на цьому пристрої.','publishStory':'Опублікувати історію','storyShared':'Історію опубліковано!','storyPhotoRequired':'Спочатку обери фото.','storyExpired':'Історії зникають через 24 години.','storyJustNow':'Щойно',
    'cheersTitle':'Стіна підтримки','cheersEyebrow':'МАЛЕНЬКІ ЖЕСТИ, ВЕЛИКА ПІДТРИМКА',
    'cheersEmpty':'Тут скоро з’явиться підтримка','cheersEmptyCopy':'Надішли перше підбадьорення комусь зі своєї команди.',
    'youCheered':'Ти підтримав','cheerSentToday':'Підтримку вже надіслано сьогодні','cheerSentShort':'Надіслано',
    'checkinCelebrationTitle':'Ти з’явився сьогодні!','checkinCelebrationCopy':'Кожен маленький крок має значення. Ти щойно зробив свій.',
    'threeDayStreakTitle':'Три дні поспіль!','weekStreakTitle':'Цілий тиждень у ритмі!',
    'streakLabel':'ДНІ ПОСПІЛЬ','challengeProgressLabel':'ПРОГРЕС ЧЕЛЕНДЖУ',
    'nextMilestoneLabel':'НАСТУПНА ВІХА','continueLabel':'Продовжити','seeCrewLabel':'До команди',
    'cheerDeviceNote':'У демоверсії підтримка зберігається лише на цьому пристрої.',
    'freshWeekLabel':'ПОЧНИ СВОЮ СЕРІЮ'
  });

  const en = {
    workspace:'WORKSPACE', today:'Today', explore:'Explore', create:'Create challenge', createChallenge:'Create challenge',
    crew:'Crew', profile:'Profile', betterTogether:'Better together', inviteFriends:'Small promises are easier to keep with people beside you.',
    inviteCrew:'Invite your crew', previewSaved:'Preview · saved on this device', yourProfile:'Your profile', yourSpace:'YOUR SPACE',
    account:'Account', signIn:'Sign in', signOut:'Sign out', accountConnected:'Account connected',
    authWithGoogle:'Continue with Google', authWithFacebook:'Continue with Facebook', authWithApple:'Continue with Apple',
    authContinueOr:'OR CONTINUE WITH EMAIL', authProviderNotConfigured:'This sign-in method is not configured in Supabase yet. Add the provider Client ID and Secret under Authentication settings first.',
    authEyebrow:'YOUR CHECKINCREW ACCOUNT', authWelcome:'Welcome back!', authWelcomeCopy:'Sign in to keep your CheckInCrew profile with you.',
    authCreateTitle:'Create your account', authCreateCopy:'Join your crew and save your profile.',
    authTabSignIn:'Sign in', authTabSignUp:'Create account', authEmail:'Email address', authPassword:'Password',
    authName:'What should we call you?', authNewPassword:'New password', authForgot:'Forgot password?', authSendReset:'Send reset link',
    authBackToSignIn:'Back to sign in', authSubmitSignIn:'Sign in', authSubmitSignUp:'Create account',
    authPasswordRule:'At least 8 characters.', authLegal:'By continuing, you agree to our Terms and Privacy notice.',
    authConfigTitle:'Supabase needs to be connected', authConfigCopy:'Add your Project URL and Publishable key to supabase-config.js. Sign-in and sign-up will be available after that.',
    authSdkMissing:'The Supabase SDK could not be loaded. Check your internet connection and refresh the page.',
    authCheckEmail:'Check your inbox — we sent you an email to confirm your account.',
    authResetSent:'If an account exists for this address, a password reset link will arrive by email.',
    authPasswordUpdated:'Your password has been updated. You can keep using your account.',
    authSignedIn:'You are signed in.', authSignedOut:'You have signed out on this device.',
    authGenericError:'Something went wrong. Check your details and try again.',
    authProfileError:'Your account is connected, but the profile could not be loaded. Check the Supabase SQL schema.',
    authSignedInAs:'Signed in as', authLocalDataNote:'Your account is connected. Challenges, check-ins and Stories in this preview are still stored on this device.',
    previewOnlyNote:'Your profile and demo data are stored on this device. Sign in to connect your account.',
    
    preview:'PREVIEW', letsMake:"Let's make today", count:'count.', todayLead:'A little progress, shared with the people who keep you going.',
    yourCrewIsHere:'YOUR CREW IS HERE', showUpTogether:'Show up for yourself.<br><span>Show up together.</span>',
    heroCopy:'Pick one small promise for today. Your people are right here to cheer you on.',
    findAChallenge:'Find a challenge', inviteFriendsShort:'Invite friends', yourMomentum:'YOUR MOMENTUM', smallWinsCount:'Small wins add up',
    currentStreak:'Current streak', checkinsThisWeek:'Check-ins this week', activeChallenges:'Active challenges',
    crewPosition:'Crew position', keepItGoing:'Keep the rhythm going', oneDayAtATime:'One day at a time',
    keepShowingUp:'Keep showing up', goodCompany:'Good company, good progress', todayFocus:"TODAY'S FOCUS",
    yourChallenges:'Your challenges', viewAll:'View all', freshStart:'A fresh start feels good.',
    noChallenges:'Explore a challenge or create one with your friends.', exploreChallenges:'Explore challenges',
    yourWeek:'YOUR WEEK', consistencyLooksGood:'Consistency looks good', dailyCheckins:'Daily check-ins',
    crewPulse:'CREW PULSE', goodThingsHappen:'Good things happen together', active:'ACTIVE',
    seeYourCrew:'See your crew', littleReminder:'A LITTLE REMINDER',
    nudgeText:"Consistency isn't about being perfect. It's about coming back.",
    weeklyMission:'WEEKLY QUEST', activeDaysThisWeek:'active days this week', missionIntro:'Build your own rhythm, one small win at a time.',
    missionDone:'Goal reached! You showed up on {days} different days this week. Keep that feeling going.',
    daysDone:'DAYS DONE', seeYourProgress:'See my progress', weeklyGoal:'Your weekly goal', weeklyGoalCopy:'How many days would you like to show up?',
    goal3Days:'3 days', goal4Days:'4 days', goal5Days:'5 days', goal6Days:'6 days', goal7Days:'7 days',
    popularPick:'POPULAR', justAdded:'JUST ADDED',
    findYourNext:'FIND YOUR NEXT WIN', exploreTitle:'Find your next challenge.',
    exploreLead:'Small, realistic goals are easier to keep together.', sortBy:'Sort', all:'All', activity:'Activity',
    learning:'Learning', wellness:'Wellness', lifestyle:'Lifestyle', creativity:'Creativity',
    privateByDefault:'Private by default', nothingFound:'Nothing found yet',
    tryAnotherSearch:'Try another search or choose a different category.', clearFilters:'Clear filters',
    makeItYours:'MAKE IT YOURS', createTitle:'Create a challenge.', createLead:'Choose one small daily action. Your crew can help you keep it.',
    simpleByDesign:'SIMPLE BY DESIGN', theBasics:'The basics', theBasicsCopy:'Give your challenge a clear, friendly name.',
    challengeName:'Challenge name', nameHint:'Keep it short so everyone knows what to do.', dailyAction:'Daily action',
    goalHint:'Be specific and realistic. One action is enough.', shortDescription:'Short description · optional',
    shapeTheChallenge:'Shape the challenge', shapeCopy:'Choose a category and a duration that feels achievable.',
    category:'Category', duration:'Duration', yourCrew:'Your crew',
    crewPrivacyCopy:"Every new challenge starts private. Invite people when you're ready.",
    privateChallenge:'Private challenge', inviteOnly:'Only people with your invitation can join.',
    default:'DEFAULT', createAndContinue:'Create challenge', createFootnote:'You can edit or end your challenge later.',
    private:'Private', makeItStick:'Make it stick', makeItStickCopy:'A great challenge is small enough to repeat and clear enough to remember.',
    peopleMakeProgress:'PEOPLE MAKE PROGRESS', yourCrewTitle:'Your crew.', crewLead:'A little encouragement can make a big difference.',
    invite:'Invite', yourCircle:'YOUR CIRCLE', betterWhenTogether:"Better when we're together.",
    crewSummaryCopy:'Celebrate the effort, not just the finish line. Everyone moves at their own pace.',
    thePeople:'THE PEOPLE', crewMembers:'Crew members', addPeople:'Add people',
    friendlyCompetition:'A LITTLE FRIENDLY', crewLeaderboard:'Crew leaderboard',
    leaderboardNote:"Demo scores are illustrative. In the live product, everyone's check-ins will sync.",
    playTogether:'PLAY TOGETHER', smallBreakBigBoost:'A small break. A big boost.', justForFun:'JUST FOR FUN',
    memoryMatch:'Memory Match', memoryCopy:'A quick brain break. Match the pairs.', focusSprint:'Focus Sprint',
    focusCopy:'A calm timer for a focused session.', yourJourney:'YOUR JOURNEY', profileTitle:'Your progress, your pace.',
    profileLead:'Every check-in is a promise you kept to yourself.', editProfile:'Edit profile',
    crewMember:'Crew member', previewProfile:'PREVIEW PROFILE', earnedAlongTheWay:'EARNED ALONG THE WAY',
    yourAchievements:'Your achievements', recentSmallWins:'RECENT SMALL WINS', recentActivity:'Recent activity',
    localDataNotice:'This preview keeps your profile and check-ins on this device only. Sign-in and cross-device sync are the next step.',
    madeForMomentum:'Made for momentum', helpAndFeedback:'Help & feedback', dailyPromise:"TODAY'S PROMISE",
    readyToCheckIn:'Ready to check in?', optionalNote:'Add a note · optional',
    optionalNote:'Private note · optional', privateNoteHint:'Only you can see this note in your profile.', honorSystem:"Check-ins are self-reported and based on trust. We don't ask for proof.", confirmCheckin:'Confirm check-in',
    makeItYourSpace:'MAKE IT YOUR SPACE', settingsTitle:'Settings', appearance:'Appearance', colourTheme:'Colour theme',
    chooseYourLook:'Choose the feel of your workspace.', reduceMotion:'Reduce motion',
    reduceMotionCopy:'Use fewer transitions and animations.', language:'Language', appLanguage:'App language',
    languageCopy:'Your choice is saved on this device.', reminders:'Reminders', dailyNudge:'Daily nudge',
    dailyNudgeCopy:'A gentle reminder in this preview.', crewUpdates:'Crew updates',
    crewUpdatesCopy:'Show activity in your crew feed.', privacy:'Privacy', profileVisibility:'Profile visibility',
    privacyLocalCopy:'Preview preference only. Server rules come with account sync.',
    about:'About', aboutCopy:'CheckInCrew helps people keep small promises together. You are using the interactive browser preview.',
    installApp:'Install the app', resetPreview:'Reset demo data', localPreview:'Local preview · no account or payment required',
    yourPeople:'YOUR PEOPLE', notifications:'Notifications',
    notificationsDemo:'These are sample updates in the local preview. Live notifications will be connected after accounts and a backend are added.',
    welcomeTo:'WELCOME TO', welcomeCopy:'A small daily promise feels lighter when your people are right there with you.',
    chooseOne:'Choose one simple challenge', bringYourCrew:'Bring your people along', celebrateProgress:'Celebrate showing up',
    explorePreview:'Explore the preview', welcomeFootnote:'No sign-up needed for this preview. Your demo data stays on this device.',
    quietMomentum:'QUIET MOMENTUM', timerCopy:'Choose a focus block. Keep one promise to your attention.',
    readyWhenYouAre:'Ready when you are.', reset:'Reset', startFocus:'Start focus',
    categoryReading:'Reading', categoryActivity:'Activity', categoryWellness:'Wellness',
    categoryLifestyle:'Lifestyle', categoryCreativity:'Creativity', categoryLearning:'Learning',
    checkIn:'Check in', checkedIn:'Checked in', details:'Details', joinChallenge:'Join challenge',
    leaveChallenge:'Leave challenge', shareChallenge:'Share', reportChallenge:'Report',
    joined:'Joined', days:'days', members:'members', 'check-ins':'check-ins', 'day streak':'day streak',
    peopleJoined:'joined', viewChallenge:'View challenge', beTheFirst:'Be the first to join',
    checkInToday:'Check in today', daysDuration:'days', peopleInCrew:'people in crew', yourProgress:'Your progress',
    aboutThisChallenge:'About this challenge', peopleDoingIt:"Who's in", manualCheckinDisclaimer:'Check-ins are self-reported and based on trust.',
    joinFirst:'Join this challenge first.', checkinDone:'You have already checked in today.', checkinSaved:'Check-in saved. Keep that momentum going!',
    challengeCreated:'Your challenge has been created in this preview.', editChallenge:'Edit challenge', editChallengeCopy:'You can change the goal until the first member check-in.', challengeEditLocked:'Challenge details are locked after the first check-in.', challengeEditLockedAfterCheckin:'After the first check-in, challenge details will be locked.', challengeUpdated:'Changes saved.', joinedToast:'You joined the challenge!',
    challengeLeft:'You left this challenge.', challengeEnded:'Challenge ended.', alreadyJoined:'You have already joined this challenge.',
    demoInvite:'This is a demo link. Real cross-device invites will work after the backend is connected.',
    copied:'Invite text copied.', nameRequired:'Add a challenge name.', goalRequired:'Describe the daily action.',
    profileSaved:'Profile updated.', noBackdate:'Past check-ins cannot be added.', reportSaved:'Report saved on this device only.',
    kudosSent:'Encouragement sent!', focusStarted:'Focus sprint started. One step at a time.',
    focusPaused:'Timer paused.', focusFinished:'Nice work! Take a short break.',
    inviteText:'Join my crew on CheckInCrew!', addNote:'What helped you show up today?',
    reportPrompt:'What concerns you about this challenge?', localOnlyReport:'In the preview, this report is stored on this device only.',
    sendReport:'Send report', close:'Close', copyText:'Copy text', copyManually:'Copy the text manually.',
    endChallenge:'End challenge', endConfirm:'End this challenge? It cannot be returned to active status.',
    leaveConfirm:'This challenge will be removed from your active list. Continue?',
    displayName:'Display name', username:'Username', shortBio:'Short bio', profileFieldsRequired:'Enter a name and username.',
    cancel:'Cancel', saveChanges:'Save changes', resetConfirm:'This clears local demo progress. Continue?',
    savedOnDevice:'Saved on this device.', checkinCrew:'CheckInCrew',
    howCheckincrewWorks:'How CheckInCrew works', chooseAChallenge:'Choose a challenge',
    helpChooseCopy:'Choose a small daily action or create your own private challenge.',
    showUp:'Show up', helpShowCopy:'When you complete your action, submit one check-in for today.',
    keepEachOtherGoing:'Keep each other going', helpCrewCopy:'Share progress and encourage your friends. In this preview, the data stays local.',
    helpPreviewLimit:'This is an interactive prototype. Real accounts, sync, and notifications are not connected yet.',
    gotIt:'Got it', putItOnHome:'Add it to your Home Screen', installIntro:'On iPhone, open this page in Safari, tap Share, then choose Add to Home Screen.',
    installStepOne:'Open this page in Safari.', installStepTwo:'Tap the Share button at the bottom of the screen.',
    installStepThree:'Choose Add to Home Screen and confirm.', installed:'App added.', backOnline:'Connection restored.',
    offlineMode:'You are offline. The saved app shell is available.', resume:'Resume', pause:'Pause', startAgain:'Start again',
    memoryGameIntro:'Find all six pairs. A quick game for a short break.', pairsFound:'pairs found', moves:'moves',
    hiddenCard:'Hidden card', memoryFinished:'All pairs found. Nice work!', memoryHint:'Flip two cards at a time and remember where they are.',
    playAgain:'Play again', demoReset:'Demo reset to its starting state.', today:'Today', yesterday:'Yesterday', twoDaysAgo:'Two days ago',
    peopleJoined:'joined', totalCheckins:'Total check-ins', bestStreak:'Best streak', challengesJoined:'Challenges joined',
    firstSteps:'First steps', firstStepsCopy:'Your first daily check-in', showedUp:'You showed up', showedUpCopy:'Five check-ins saved',
    teamPlayer:'Team player', teamPlayerCopy:'You joined a crew challenge', steadyWins:'Steady wins', steadyWinsCopy:'Five days in a row',
    miaStreak:'Mia is on a streak', miaStreakCopy:'Day five in a row — send some encouragement.',
    samInvite:'An invite from Sam', samInviteCopy:'Sam wants to get moving together.',
    crewWin:'A crew win', crewWinCopy:'Your crew has made a lot of small wins.',
    dailyCheckin:'Daily check-in', sampleActivity:'sample', youCheckedIn:'you checked in', noRecentActivity:'No activity yet.',
    sendKudos:'Send encouragement', kudos:'Kudos', blockUser:'Block user', blockConfirm:'This member will be hidden from your crew in this preview. Continue?', userBlocked:'Member blocked in this preview.', backOnline:'Connection restored', offlineMode:'Offline. Saved app shell is available.',
    savedOnDevice:'Saved on this device.', resetPreview:'Reset demo data', privateByDefault:'Private by default',
    popular:'Popular', shortest:'Shortest', longest:'Longest',
    weeklyMissionFresh:'Your week starts here. One small check-in is all it takes to begin your rhythm.',
    storiesEyebrow:'REAL MOMENTS, SHARED PROGRESS', storiesTitle:'Crew stories', stories24h:'24 HOURS', addStory:'Your story',
    takePhoto:'Take a photo', chooseFromLibrary:'Choose from library',
    storyLimit:'You can post up to 10 stories in 24 hours.', storyStorageError:'Could not save this photo on your device. Please try again.', storyViews:'VIEWS', sampleStory:'SAMPLE STORY · PREVIEW',
    storyFileTooLarge:'This photo is too large. Maximum size is 15 MB.', storyImageOnly:'Choose a JPG, PNG or WebP photo.',
    storyDeleteConfirm:'This story will be permanently deleted. Continue?', deleteStory:'Delete story', storyDeleted:'Story deleted.',
    storyOf:'STORY', storyNoPhoto:'This photo is unavailable. It may have been deleted.', reactionHeart:'Like this story', reactionFire:'Fire', reactionMuscle:'Strong', reactionClap:'Applause', shareYourMoment:'Share this moment', storyMoment:'SHARE A MOMENT', createStory:'Create a story', storyCreateCopy:'Capture a little win from one of your challenges.', choosePhoto:'Choose a photo', storyPhotoHint:'A photo from your day · JPG, PNG or WEBP', storyCaption:'Add a caption', linkChallenge:'Link a challenge', storyExpiryHint:'Your story disappears after 24 hours. In this preview it is saved on this device.', publishStory:'Share story', storyShared:'Story published!', storyPhotoRequired:'Choose a photo first.', storyExpired:'Stories disappear after 24 hours.', storyJustNow:'Just now',
    cheersTitle:'Crew cheers', cheersEyebrow:'SMALL GESTURES, BIG SUPPORT',
    cheersEmpty:'Your wall is ready for its first cheer', cheersEmptyCopy:'Send someone in your crew a little encouragement to get things started.',
    youCheered:'You cheered', cheerSentToday:'You already sent encouragement today', cheerSentShort:'Sent',
    checkinCelebrationTitle:'You showed up today!', checkinCelebrationCopy:'Every small step matters. You just made yours.',
    threeDayStreakTitle:'Three days in a row!', weekStreakTitle:'A full week in rhythm!',
    streakLabel:'DAY STREAK', challengeProgressLabel:'CHALLENGE PROGRESS',
    nextMilestoneLabel:'TO NEXT MILESTONE', continueLabel:'Keep going', seeCrewLabel:'See your crew',
    cheerDeviceNote:'In this preview, cheers are saved on this device only.',
    freshWeekLabel:'START YOUR STREAK', cheerSentShort:'Sent'
  };
  const messages = { en: en, uk: uk };
  function t(key) { const locale=messages[state.settings.language] || messages.en; return locale[key] || messages.en[key] || key; }

  const crew = [
    { id:'me', name:'Alex Morgan', handle:'@alexmorgan', initials:'AM', tone:'peach', status:'You' },
    { id:'mia', name:'Mia Chen', handle:'@miachen', initials:'MC', tone:'lilac', status:'On a 5-day streak' },
    { id:'sam', name:'Sam Rivera', handle:'@samrivera', initials:'SR', tone:'mint', status:'Checked in today' },
    { id:'jordan', name:'Jordan Davis', handle:'@jordandavis', initials:'JD', tone:'blue', status:'Checked in today' },
    { id:'noah', name:'Noah Kim', handle:'@noahkim', initials:'NK', tone:'amber', status:'On a 3-day streak' }
  ];

  function localDay(date) {
    const d = date || new Date();
    return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  }
  function shiftDay(day, amount) {
    const parts = day.split('-').map(Number);
    const d = new Date(parts[0], parts[1]-1, parts[2]);
    d.setDate(d.getDate()+amount);
    return localDay(d);
  }
  function daysAgo(amount) { return shiftDay(localDay(), -amount); }
  function readLegacy(key, fallback) { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } }
  function seedState() {
    const oldName = readLegacy(LEGACY_PROFILE_NAME, 'Alex Morgan');
    const oldHandle = readLegacy(LEGACY_PROFILE_HANDLE, '@' + oldName.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,20));
    const oldLanguage = readLegacy(LEGACY_LANGUAGE, 'en');
    const oldTheme = readLegacy(LEGACY_THEME, 'midnight');
    const validTheme = ['midnight','aurora','daylight','rose','ocean','forest'].includes(oldTheme) ? oldTheme : 'midnight';
    const challenges = [
      { id:'read-20', title:'Read 10 pages', titleUk:'Прочитай 10 сторінок', category:'Learning', goal:'Read at least 10 pages from a book or article.', goalUk:'Щодня читай щонайменше 10 сторінок книги або статті.', description:'Make a little room for reading every day. Ten pages is enough to build a rhythm.', descriptionUk:'Знайди трохи часу для читання щодня. Десять сторінок — гарний початок.', duration:7, startDate:daysAgo(4), ownerId:'mia', isJoined:true, memberIds:['me','mia','sam','jordan'], groupCheckins:18, popularity:94 },
      { id:'move-20', title:'Move for 20 minutes', titleUk:'Рухайся 20 хвилин', category:'Activity', goal:'Walk, run, cycle, or stretch for 20 minutes.', goalUk:'Прогуляйся, пробіжися, покатайся на велосипеді або потягнися 20 хвилин.', description:'Get outside, move your body, and cheer one another on.', descriptionUk:'Вийди на свіже повітря, порухайся та підтримай свою команду.', duration:14, startDate:daysAgo(6), ownerId:'sam', isJoined:true, memberIds:['me','sam','noah','jordan'], groupCheckins:31, popularity:90 },
      { id:'water-6', title:'Drink 6 glasses of water', titleUk:'Випий 6 склянок води', category:'Wellness', goal:'Drink six glasses of water throughout the day.', goalUk:'Рівномірно випий шість склянок води протягом дня.', description:'A simple hydration goal to feel your best, one glass at a time.', descriptionUk:'Проста звичка, яка допомагає дбати про себе маленькими кроками.', duration:21, startDate:daysAgo(10), ownerId:'me', isJoined:true, memberIds:['me','mia','noah'], groupCheckins:27, popularity:86 }
    ];
    const checkins = [];
    [3,2,1].forEach(n => checkins.push({ id:'seed-r-'+n, challengeId:'read-20', day:daysAgo(n), note:'Made time for a few pages.', demo:true }));
    [5,4,2,1].forEach(n => checkins.push({ id:'seed-m-'+n, challengeId:'move-20', day:daysAgo(n), note:'Moved a little today.', demo:true }));
    [7,5,3,1].forEach(n => checkins.push({ id:'seed-w-'+n, challengeId:'water-6', day:daysAgo(n), note:'Keeping the water nearby.', demo:true }));
    return {
      version:2,
      user:{ id:'me', name:oldName, handle:oldHandle, bio:'Keeping small promises, one day at a time.', timezone:Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' },
      settings:{ language:oldLanguage==='uk'?'uk':'en', theme:validTheme, reduceMotion:readLegacy('checkincrew-reduce-motion','false')==='true', visibility:'private', weeklyGoal:4, preferences:{dailyNudge:false,crewUpdates:true}, onboardingSeen:false },
      challenges, checkins, reports:[], kudos:[], blockedUsers:[], activities:[],
      stories:[], storyViews:[], storyReactions:[], cheerHistory:[], storyDemoSeeded:false
    };
  }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version===2 && parsed.user && Array.isArray(parsed.challenges) && Array.isArray(parsed.checkins)) {
          parsed.settings=parsed.settings || {};
          parsed.settings.language=parsed.settings.language==='uk'?'uk':'en';
          parsed.settings.theme=['midnight','aurora','daylight','rose','ocean','forest'].includes(parsed.settings.theme)?parsed.settings.theme:'midnight';
          parsed.settings.reduceMotion=Boolean(parsed.settings.reduceMotion);
          parsed.settings.visibility=parsed.settings.visibility || 'private';
          parsed.settings.weeklyGoal=Math.min(7,Math.max(3,Number(parsed.settings.weeklyGoal)||4));
          parsed.settings.preferences=Object.assign({dailyNudge:false,crewUpdates:true},parsed.settings.preferences || {});
          parsed.settings.notificationsRead=Boolean(parsed.settings.notificationsRead);
          parsed.settings.onboardingSeen=Boolean(parsed.settings.onboardingSeen);
          parsed.user.bio=parsed.user.bio || '';
          parsed.user.timezone=parsed.user.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
          parsed.challenges=parsed.challenges.map(function(item){
            item.memberIds=Array.isArray(item.memberIds)?item.memberIds:[];
            item.isJoined=Boolean(item.isJoined);
            return item;
          });
          parsed.blockedUsers=Array.isArray(parsed.blockedUsers)?parsed.blockedUsers:[];
          parsed.stories=Array.isArray(parsed.stories)?parsed.stories:[];
          parsed.storyDemoSeeded=Boolean(parsed.storyDemoSeeded);
          parsed.storyViews=Array.isArray(parsed.storyViews)?parsed.storyViews:[];
          parsed.storyReactions=Array.isArray(parsed.storyReactions)?parsed.storyReactions:[];
          parsed.kudos=Array.isArray(parsed.kudos)?parsed.kudos:[];
          parsed.reports=Array.isArray(parsed.reports)?parsed.reports:[];
          parsed.activities=Array.isArray(parsed.activities)?parsed.activities:[];
          parsed.cheerHistory=Array.isArray(parsed.cheerHistory)?parsed.cheerHistory:parsed.activities.filter(function (item) { return item.type==='kudos' && item.toUserId; });
          return parsed;
        }
      }
    } catch (error) { console.warn('CheckInCrew local data could not be read.', error); }
    return seedState();
  }
  let state = loadState();
  state.stories=Array.isArray(state.stories)?state.stories:[];
  state.storyViews=Array.isArray(state.storyViews)?state.storyViews:[];
  state.storyReactions=Array.isArray(state.storyReactions)?state.storyReactions:[];
  state.cheerHistory=Array.isArray(state.cheerHistory)?state.cheerHistory:[];
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { toast('Storage is full. Export or clear old browser data.', 'warning'); }
  }
  function seedDemoStorySamples() {
    if (state.storyDemoSeeded) return;
    if (state.stories.length) {
      state.storyDemoSeeded=true;
      persist();
      return;
    }
    const now=Date.now();
    state.stories=[
      {id:'sample-story-mia',authorId:'mia',photo:photos.Activity,caption:'A little movement, a little sunshine. ☀️',captionUk:'Трохи руху та сонця. ☀️',challengeId:'move-20',createdAt:now-42*60*1000,demo:true},
      {id:'sample-story-sam',authorId:'sam',photo:photos.Crew,caption:'Small steps still move you forward. 💧',captionUk:'Навіть маленькі кроки ведуть уперед. 💧',challengeId:'water-6',createdAt:now-2*60*60*1000,demo:true}
    ];
    state.storyDemoSeeded=true;
    persist();
  }
  seedDemoStorySamples();

  let currentPage = 'today';
  let activeChallengeId = null;
  let currentFilter = 'All';
  let timerInterval = null;
  let timerSeconds = 25 * 60;
  let timerInitialSeconds = 25 * 60;
  let timerRunning = false;
  let memoryState = null;
  let installPrompt = null;
  let toastTimer = null;
  let storyDbPromise = null;
  let storyPlaybackTimer = null;
  let storyPlaybackList = [];
  let currentStoryIndex = 0;
  let storyDraftPreviewUrl = null;
  let selectedStoryFile = null;
  let pendingDeleteStoryId = null;
  let supabaseClient = null;
  let authSession = null;
  let authUser = null;
  let authMode = 'signin';
  let authBusy = false;
  let authProfileRequest = 0;
  let authSdkUnavailable = false;
  let authSubscription = null;
  let previewUserSnapshot = null;
  const storyObjectUrls = new Map();
  let remoteStories = [];
  let remoteStoryChallenges = [];
  let remoteStoryViews = [];
  let remoteStoryReactions = [];
  let remoteStoriesLoaded = false;
  let storyLoadRequest = 0;
  let storyRealtimeChannel = null;
  let storyRefreshTimer = null;
  const STORY_DB_NAME = 'checkincrew-media-v1';
  const STORY_DB_STORE = 'photos';
  const STORY_DURATION_MS = 6500;
  const STORY_MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
  const STORY_MAX_DAILY_POSTS = 10;

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char];
    });
  }
  function initials(name) {
    return String(name || 'CC').trim().split(/\s+/).slice(0,2).map(function (part) { return part.charAt(0).toUpperCase(); }).join('') || 'CC';
  }
  function categoryName(category) {
    return t(({Activity:'categoryActivity',Learning:'categoryLearning',Wellness:'categoryWellness',Lifestyle:'categoryLifestyle',Creativity:'categoryCreativity'})[category] || category);
  }
  function challengeText(challenge, field) {
    if (!challenge) return '';
    const localized=field+'Uk';
    return state.settings.language==='uk' && challenge[localized] ? challenge[localized] : (challenge[field] || '');
  }
  function imageFor(category) { return photos[category] || photos.Learning; }
  function iconUse(id) { return '<svg aria-hidden="true"><use href="#' + id + '"></use></svg>'; }
  function avatarHtml(person, small) {
    return '<span class="avatar ' + (small?'avatar-small ':'') + 'tone-' + escapeHtml(person.tone || 'lilac') + '">' + escapeHtml(person.initials || initials(person.name)) + '</span>';
  }
  function getMember(id) {
    if (id==='me' || (authUser && id===authUser.id)) return { id:id,name:state.user.name,handle:state.user.handle,initials:initials(state.user.name),tone:'peach',status:'You' };
    return crew.find(function (person) { return person.id===id; }) || { id:id,name:'Crew member',handle:'',initials:'CC',tone:'lilac',status:'' };
  }
  function isOwnStoryAuthor(authorId) {
    return authorId==='me' || Boolean(authUser && authorId===authUser.id);
  }
  function storyPerson(story) {
    if (isOwnStoryAuthor(story.authorId)) return {id:story.authorId,name:state.user.name,handle:state.user.handle,initials:initials(state.user.name)};
    return story.author || {id:story.authorId,name:story.authorName || 'Crew member',handle:story.authorHandle || '',initials:initials(story.authorName || 'Crew member')};
  }
  function getChallenge(id) { return state.challenges.find(function (item) { return item.id===id; }); }
  function checkinsFor(id) { return state.checkins.filter(function (item) { return item.challengeId===id && item.demo!==true; }); }
  function hasCheckedInToday(id) {
    const today=localDay();
    return state.checkins.some(function (item) { return item.demo!==true && item.challengeId===id && item.day===today; });
  }
  function allDaysFor(id) {
    return new Set(state.checkins.filter(function (item) { return item.challengeId===id && item.demo!==true; }).map(function (item) { return item.day; }));
  }
  function currentStreak(id) {
    const days=allDaysFor(id), today=localDay();
    let cursor=days.has(today)?today:shiftDay(today,-1), streak=0;
    while (days.has(cursor) && streak<90) { streak++; cursor=shiftDay(cursor,-1); }
    return streak;
  }
  function totalChecks(id) { return state.checkins.filter(function (item) { return item.challengeId===id && item.demo!==true; }).length; }
  function daysElapsed(challenge) {
    const start=challenge.startDate || localDay();
    const diff=Math.floor((new Date(localDay()+'T12:00:00')-new Date(start+'T12:00:00'))/86400000);
    return Math.max(0,Math.min(challenge.duration,diff+1));
  }
  function progressFor(challenge) {
    const count=Math.min(challenge.duration,totalChecks(challenge.id));
    return Math.max(0,Math.min(100,Math.round(count/challenge.duration*100)));
  }
  function weekStart() {
    const d=new Date(); d.setHours(0,0,0,0);
    const day=(d.getDay()+6)%7; d.setDate(d.getDate()-day);
    return localDay(d);
  }
  function weeklyCount() {
    const start=weekStart();
    return state.checkins.filter(function (item) { return item.demo!==true && item.day>=start && item.day<=localDay(); }).length;
  }
  function weekSeries() {
    const start=weekStart(), names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], values=[];
    for (let i=0;i<7;i++) {
      const day=shiftDay(start,i);
      values.push({day:day,label:names[i],count:state.checkins.filter(function (item) { return item.demo!==true && item.day===day; }).length,isToday:day===localDay(),future:day>localDay()});
    }
    return values;
  }
  function dateLabel(date, options) {
    return new Intl.DateTimeFormat(state.settings.language==='uk'?'uk-UA':'en-US', options || {month:'short',day:'numeric'}).format(date);
  }
  function greeting() {
    const hour=new Date().getHours();
    const key=hour<12?'Good morning':hour<18?'Good afternoon':'Good evening';
    const translate={ 'Good morning':'Доброго ранку','Good afternoon':'Добрий день','Good evening':'Доброго вечора' };
    return (state.settings.language==='uk'?translate[key]:key) + ', ' + state.user.name.split(' ')[0];
  }
  function setText(selector, value) { const el=$(selector); if (el) el.textContent=value; }
  function applyPreferences() {
    document.body.dataset.theme=state.settings.theme || 'midnight';
    const themeColours={midnight:'#11101d',aurora:'#0b171b',daylight:'#f4f1fa',rose:'#1b101b',ocean:'#0d1422',forest:'#101a15'};
    const themeMeta=$('meta[name="theme-color"]');
    if(themeMeta)themeMeta.setAttribute('content',themeColours[state.settings.theme]||themeColours.midnight);
    document.documentElement.style.colorScheme=state.settings.theme==='daylight'?'light':'dark';
    document.body.classList.toggle('reduce-motion',Boolean(state.settings.reduceMotion));
    document.documentElement.lang=state.settings.language || 'en';
    const lang=$('#languageSelect'); if (lang) lang.value=state.settings.language;
    const theme=$('#themeSelect'); if (theme) theme.value=state.settings.theme;
    document.querySelectorAll('[data-theme-choice]').forEach(function (button) { const active=button.dataset.themeChoice===state.settings.theme; button.classList.toggle('active',active); button.setAttribute('aria-pressed',String(active)); });
    const motion=$('#reduceMotionToggle'); if (motion) motion.checked=Boolean(state.settings.reduceMotion);
    $$('[data-pref]').forEach(function (input) { input.checked=Boolean(state.settings.preferences[input.dataset.pref]); });
    const visibility=$('#visibilitySelect'); if (visibility) visibility.value=state.settings.visibility || 'private';
    const weeklyGoal=$('#weeklyGoalSelect'); if (weeklyGoal) weeklyGoal.value=String(state.settings.weeklyGoal || 4);
    $$('[data-i18n]').forEach(function (el) {
      const key=el.dataset.i18n;
      if (!el.dataset.defaultHtml) el.dataset.defaultHtml=el.innerHTML;
      if (state.settings.language==='en') el.innerHTML=el.dataset.defaultHtml;
      else if (key==='showUpTogether') el.innerHTML=t(key);
      else el.textContent=t(key);
    });
    $$('[data-i18n-placeholder]').forEach(function (el) { el.placeholder=t(el.dataset.i18nPlaceholder); });
  }

  function renderHeader() {
    setText('#headerGreeting',greeting());
    setText('#sidebarName',state.user.name);
    setText('#headerAvatar',initials(state.user.name));
    setText('#sidebarAvatar',initials(state.user.name));
    setText('#profileAvatar',initials(state.user.name));
    setText('#profileName',state.user.name);
    setText('#profileHandle',state.user.handle);
    setText('#profileBio',state.user.bio);
    const now=new Date();
    setText('#todayDate',new Intl.DateTimeFormat(state.settings.language==='uk'?'uk-UA':'en-US',{weekday:'long',month:'long',day:'numeric'}).format(now).toUpperCase());
    setText('#footerYear',String(now.getFullYear()));
    const activeCount=state.challenges.filter(function (item) { return item.isJoined && !item.ended; }).length;
    setText('#statChallenges',String(activeCount));
    setText('#statCheckins',String(weeklyCount()));
    const streaks=state.challenges.filter(function (item) { return item.isJoined; }).map(function (item) { return currentStreak(item.id); });
    setText('#statStreak',String(Math.max(0,...streaks)));
    setText('#statRank','#2');
    const visibleCrewCount=crew.filter(function (person) { return person.id==='me' || !state.blockedUsers.includes(person.id); }).length;
    setText('#crewMemberCount',String(visibleCrewCount)+' '+(state.settings.language==='uk'?'учасників':'members'));
    setText('#crewChallengeCount',String(activeCount)+' '+(state.settings.language==='uk'?'активні челенджі':'active challenges'));
    setText('#weekLabel',state.settings.language==='uk'?'ЦЬОГО ТИЖНЯ':'THIS WEEK');$('#notificationDot').hidden=Boolean(state.settings.notificationsRead);
  }
  function renderWeekChart() {
    const container=$('#weekChart'); if (!container) return;
    const series=weekSeries(), max=Math.max(1,...series.map(function (item) { return item.count; }));
    container.innerHTML=series.map(function (item) {
      const height=item.future?4:Math.max(7,Math.round(item.count/max*64));
      return '<div class="week-day ' + (item.isToday?'today':'') + '" aria-label="' + item.label + ': ' + item.count + ' check-ins"><div class="week-bar-wrap"><span class="week-bar" style="height:' + height + 'px;opacity:' + (item.future?'.25':'1') + '"></span></div><small>' + (state.settings.language==='uk'?['Пн','Вт','Ср','Чт','Пт','Сб','Нд'][series.indexOf(item)]:item.label) + '</small></div>';
    }).join('');
    setText('#weekTotal',weeklyCount()+' '+(state.settings.language==='uk'?'відміток':'total'));
  }
  function renderWeeklyMission() {
    const goal=Math.min(7,Math.max(3,Number(state.settings.weeklyGoal)||4));
    const series=weekSeries();
    const activeDays=series.filter(function(day){return day.count>0;}).length;
    const percent=Math.min(100,Math.round(activeDays/goal*100));
    const remaining=Math.max(0,goal-activeDays);
    setText('#weeklyGoalNumber',String(goal));
    setText('#weeklyRingValue',activeDays+'/'+goal);
    setText('#weeklyMissionCopy',activeDays===0?t('weeklyMissionFresh'):(remaining===0
      ? (state.settings.language==='uk'?'Ціль виконано! Ти вже відзначився у '+activeDays+' різні дні цього тижня.':'Goal reached! You showed up on '+activeDays+' different days this week.')
      : (state.settings.language==='uk'?'Ще '+remaining+' '+(remaining===1?'день':'дні')+' — і тижневу ціль буде виконано.':'Just '+remaining+' more '+(remaining===1?'day':'days')+' to reach your weekly goal.')));
    const ring=$('#weeklyMissionRing');
    if(ring){
      ring.style.setProperty('--mission-progress',percent+'%');
      ring.setAttribute('aria-valuemax',String(goal));
      ring.setAttribute('aria-valuenow',String(Math.min(activeDays,goal)));
      ring.setAttribute('aria-valuetext',activeDays+' of '+goal+' active days');
      ring.classList.toggle('complete',remaining===0);
    }
    const days=$('#weeklyMissionDays');
    if(days)days.innerHTML=series.map(function(day){
      const label=dateLabel(new Date(day.day+'T12:00:00'),{weekday:'short'});
      const date=new Date(day.day+'T12:00:00').getDate();
      const active=day.count>0;
      const accessible=state.settings.language==='uk'
        ? label+' '+date+': '+(active?'є відмітка':'без відмітки')
        : label+' '+date+': '+(active?'checked in':'no check-in');
      return '<div class="mission-day '+(active?'done ':'')+(day.isToday?'today ':'')+(day.future?'future':'')+'" role="img" aria-label="'+escapeHtml(accessible)+'"><span class="mission-day-label">'+escapeHtml(label)+'</span><span class="mission-day-mark">'+(active?iconUse('i-check'):'')+'</span><small>'+date+'</small></div>';
    }).join('');
  }
  function challengeCardHtml(challenge) {
    const checked=hasCheckedInToday(challenge.id), progress=progressFor(challenge), streak=currentStreak(challenge.id);
    const image=challenge.photo || imageFor(challenge.category);
    const categoryColor=({Activity:'#78d9c4',Learning:'#b99aff',Wellness:'#83c9ff',Lifestyle:'#f1c57a',Creativity:'#ee9ac0'})[challenge.category] || '#b99aff';
    return '<article class="challenge-card" style="--photo:url(&quot;' + image + '&quot;);--category-color:' + categoryColor + '">' +
      '<div class="challenge-main"><div class="challenge-card-top"><span class="challenge-category">' + categoryName(challenge.category) + '</span><span class="duration-pill">' + challenge.duration + ' ' + t('days') + '</span></div>' +
      '<h3 class="challenge-title">' + escapeHtml(challengeText(challenge,'title')) + '</h3><p class="challenge-description">' + escapeHtml(challengeText(challenge,'goal')) + '</p>' +
      '<div class="challenge-progress"><div class="progress-line"><span>' + totalChecks(challenge.id) + ' / ' + challenge.duration + ' ' + t('check-ins') + '</span><strong>' + progress + '%</strong></div><div class="progress-track"><div class="progress-fill" style="width:' + progress + '%"></div></div></div></div>' +
      '<div class="challenge-side"><div class="challenge-days"><strong>' + streak + '</strong><small>' + t('day streak') + '</small></div><div class="challenge-actions"><button class="checkin-button ' + (checked?'done':'') + '" type="button" data-action="checkin" data-id="' + escapeHtml(challenge.id) + '" ' + (checked?'disabled':'') + '>' + iconUse('i-check') + '<span>' + (checked?t('checkedIn'):t('checkIn')) + '</span></button><button class="details-button" type="button" data-action="details" data-id="' + escapeHtml(challenge.id) + '">' + t('details') + ' ↗</button></div></div></article>';
  }

  function openStoryDatabase() {
    if (!window.indexedDB) return Promise.reject(new Error('IndexedDB is unavailable'));
    if (!storyDbPromise) {
      storyDbPromise = new Promise(function (resolve,reject) {
        const request=window.indexedDB.open(STORY_DB_NAME,1);
        request.onupgradeneeded=function () {
          const db=request.result;
          if (!db.objectStoreNames.contains(STORY_DB_STORE)) db.createObjectStore(STORY_DB_STORE,{keyPath:'id'});
        };
        request.onsuccess=function () { resolve(request.result); };
        request.onerror=function () { reject(request.error || new Error('Could not open story media database')); };
        request.onblocked=function () { reject(new Error('Story media database is blocked')); };
      });
    }
    return storyDbPromise;
  }
  function saveStoryPhoto(id,blob) {
    return openStoryDatabase().then(function (db) {
      return new Promise(function (resolve,reject) {
        const transaction=db.transaction(STORY_DB_STORE,'readwrite');
        transaction.objectStore(STORY_DB_STORE).put({id:id,blob:blob,updatedAt:Date.now()});
        transaction.oncomplete=function () { resolve(); };
        transaction.onerror=function () { reject(transaction.error || new Error('Could not store photo')); };
        transaction.onabort=function () { reject(transaction.error || new Error('Photo storage was aborted')); };
      });
    });
  }
  function readStoryPhoto(id) {
    return openStoryDatabase().then(function (db) {
      return new Promise(function (resolve,reject) {
        const transaction=db.transaction(STORY_DB_STORE,'readonly');
        const request=transaction.objectStore(STORY_DB_STORE).get(id);
        request.onsuccess=function () { resolve(request.result ? request.result.blob : null); };
        request.onerror=function () { reject(request.error || new Error('Could not read photo')); };
      });
    });
  }
  function deleteStoryPhoto(id) {
    if (!id) return Promise.resolve();
    const url=storyObjectUrls.get(id);
    if (url) { URL.revokeObjectURL(url); storyObjectUrls.delete(id); }
    return openStoryDatabase().then(function (db) {
      return new Promise(function (resolve,reject) {
        const transaction=db.transaction(STORY_DB_STORE,'readwrite');
        transaction.objectStore(STORY_DB_STORE).delete(id);
        transaction.oncomplete=function () { resolve(); };
        transaction.onerror=function () { reject(transaction.error || new Error('Could not delete photo')); };
      });
    }).catch(function () {});
  }
  function clearStoryMedia() {
    storyObjectUrls.forEach(function (url) { URL.revokeObjectURL(url); });
    storyObjectUrls.clear();
    return openStoryDatabase().then(function (db) {
      return new Promise(function (resolve,reject) {
        const transaction=db.transaction(STORY_DB_STORE,'readwrite');
        transaction.objectStore(STORY_DB_STORE).clear();
        transaction.oncomplete=function () { resolve(); };
        transaction.onerror=function () { reject(transaction.error || new Error('Could not clear story media')); };
      });
    }).catch(function () {});
  }
  async function storyPhotoUrl(story) {
    if (story.photo) return story.photo;
    if (story.storage_path) {
      const key='remote:'+story.id;
      if (storyObjectUrls.has(key)) return storyObjectUrls.get(key);
      if (!supabaseClient) return null;
      const {data,error}=await supabaseClient.storage.from('crew-stories').download(story.storage_path);
      if (error) throw error;
      if (!data) return null;
      const url=URL.createObjectURL(data);
      storyObjectUrls.set(key,url);
      return url;
    }
    const key=story.photoKey || story.id;
    if (storyObjectUrls.has(key)) return storyObjectUrls.get(key);
    const blob=await readStoryPhoto(key);
    if (!blob) return null;
    const url=URL.createObjectURL(blob);
    storyObjectUrls.set(key,url);
    return url;
  }

  async function loadRemoteStories(silent) {
    if (!authUser || !supabaseClient) return;
    const requestId=++storyLoadRequest;
    try {
      await loadRemoteStoryChallenges();
      const {data:rows,error}=await supabaseClient.from('stories')
        .select('id,author_id,challenge_id,storage_path,caption,created_at,expires_at')
        .gt('expires_at',new Date().toISOString())
        .order('created_at',{ascending:true})
        .limit(100);
      if (error) throw error;
      const storyRows=rows||[];
      const authorIds=Array.from(new Set(storyRows.map(function(row){return row.author_id;})));
      const storyIds=storyRows.map(function(row){return row.id;});
      let profiles=[];
      let views=[];
      let reactions=[];
      if (authorIds.length) {
        const profileResult=await supabaseClient.from('profiles')
          .select('id,display_name,username,avatar_url')
          .in('id',authorIds);
        if (profileResult.error) throw profileResult.error;
        profiles=profileResult.data||[];
      }
      if (storyIds.length) {
        const results=await Promise.all([
          supabaseClient.from('story_views').select('story_id,viewer_id,viewed_at').in('story_id',storyIds),
          supabaseClient.from('story_reactions').select('story_id,user_id,reaction,created_at').in('story_id',storyIds)
        ]);
        if (results[0].error) throw results[0].error;
        if (results[1].error) throw results[1].error;
        views=results[0].data||[];
        reactions=results[1].data||[];
      }
      if (requestId!==storyLoadRequest || !authUser) return;
      const profileById=new Map(profiles.map(function(profile){return [profile.id,profile];}));
      remoteStories=storyRows.map(function(row){
        const profile=profileById.get(row.author_id)||{};
        const authorName=profile.display_name||'Crew member';
        return Object.assign({},row,{
          remote:true,
          authorId:row.author_id,
          createdAt:Date.parse(row.created_at),
          expiresAt:Date.parse(row.expires_at),
          authorName:authorName,
          authorHandle:profile.username?'@'+profile.username:'',
          author:{id:row.author_id,name:authorName,handle:profile.username?'@'+profile.username:'',initials:initials(authorName)}
        });
      });
      remoteStoryViews=views;
      remoteStoryReactions=reactions;
      remoteStoriesLoaded=true;
      const activeKeys=new Set(remoteStories.map(function(story){return 'remote:'+story.id;}));
      storyObjectUrls.forEach(function(url,key){
        if (String(key).startsWith('remote:') && !activeKeys.has(key)) {
          URL.revokeObjectURL(url);
          storyObjectUrls.delete(key);
        }
      });
      renderStoryRail();
      if ($('#storyViewDialog').open && storyPlaybackList[currentStoryIndex] && storyPlaybackList[currentStoryIndex].remote) {
        const current=remoteStories.find(function(story){return story.id===storyPlaybackList[currentStoryIndex].id;});
        if (current) storyPlaybackList[currentStoryIndex]=current;
        else closeDialog($('#storyViewDialog'));
      }
    } catch (error) {
      console.error('Could not load CheckInCrew Stories from Supabase.',error);
      if (!silent) toast(state.settings.language==='uk'
        ? 'Не вдалося завантажити Stories із сервера. Перевір налаштування Supabase.'
        : 'Stories could not be loaded from the server. Check the Supabase setup.','warning');
    }
  }
  function stopStoryRealtime() {
    if (storyRefreshTimer) window.clearInterval(storyRefreshTimer);
    storyRefreshTimer=null;
    if (storyRealtimeChannel && supabaseClient) supabaseClient.removeChannel(storyRealtimeChannel);
    storyRealtimeChannel=null;
  }
  function startStoryRealtime() {
    if (!authUser || !supabaseClient) return;
    stopStoryRealtime();
    loadRemoteStories(true);
    if (typeof supabaseClient.channel==='function') {
      storyRealtimeChannel=supabaseClient.channel('checkincrew-stories-'+authUser.id)
        .on('postgres_changes',{event:'*',schema:'public',table:'stories'},function(){loadRemoteStories(true);})
        .on('postgres_changes',{event:'*',schema:'public',table:'story_views'},function(){loadRemoteStories(true);})
        .on('postgres_changes',{event:'*',schema:'public',table:'story_reactions'},function(){loadRemoteStories(true);})
        .subscribe();
    }
    storyRefreshTimer=window.setInterval(function(){loadRemoteStories(true);},30000);
  }
  function clearRemoteStoryState() {
    stopStoryRealtime();
    storyLoadRequest++;
    storyObjectUrls.forEach(function(url,key){
      if (String(key).startsWith('remote:')) {
        URL.revokeObjectURL(url);
        storyObjectUrls.delete(key);
      }
    });
    remoteStories=[];
    remoteStoryViews=[];
    remoteStoryReactions=[];
    remoteStoriesLoaded=false;
    if (storyPlaybackList.some(function(story){return story.remote;})) {
      closeDialog($('#storyViewDialog'));
      storyPlaybackList=[];
      currentStoryIndex=0;
    }
    renderStoryRail();
  }
  async function migrateLegacyStoryPhotos() {
    let changed=false;
    for (const story of state.stories) {
      if (!story.photo || !story.photo.startsWith('data:image/')) continue;
      try {
        const response=await fetch(story.photo);
        const blob=await response.blob();
        await saveStoryPhoto(story.id,blob);
        story.photoKey=story.id;
        delete story.photo;
        changed=true;
      } catch (error) {
        console.warn('A legacy story photo could not be migrated.',error);
      }
    }
    if (changed) persist();
  }
  function activeStories() {
    const cutoff=Date.now()-24*60*60*1000;
    if (authUser) {
      return remoteStories.filter(function (story) { return Number(story.expiresAt)>Date.now(); })
        .slice().sort(function (a,b) { return Number(a.createdAt)-Number(b.createdAt); });
    }
    const active=state.stories.filter(function (story) {
      return Number(story.createdAt)>cutoff && (story.authorId==='me' || !state.blockedUsers.includes(story.authorId));
    });
    const removed=state.stories.filter(function (story) { return !active.includes(story); });
    if (removed.length) {
      state.stories=active;
      const activeIds=new Set(active.map(function (story) { return story.id; }));
      state.storyViews=state.storyViews.filter(function (view) { return activeIds.has(view.storyId); });
      state.storyReactions=state.storyReactions.filter(function (reaction) { return activeIds.has(reaction.storyId); });
      removed.forEach(function (story) { deleteStoryPhoto(story.photoKey || story.id); });
      persist();
    }
    return active.slice().sort(function (a,b) { return Number(a.createdAt)-Number(b.createdAt); });
  }
  function groupedStories(stories) {
    const byAuthor=new Map();
    stories.forEach(function (story) {
      if (!byAuthor.has(story.authorId)) byAuthor.set(story.authorId,[]);
      byAuthor.get(story.authorId).push(story);
    });
    return Array.from(byAuthor.entries()).map(function (entry) {
      return {authorId:entry[0],items:entry[1].sort(function (a,b) { return Number(a.createdAt)-Number(b.createdAt); })};
    }).sort(function (a,b) {
      if (isOwnStoryAuthor(a.authorId)) return -1;
      if (isOwnStoryAuthor(b.authorId)) return 1;
      return Number(b.items[b.items.length-1].createdAt)-Number(a.items[a.items.length-1].createdAt);
    });
  }
  function groupHasUnseen(group) {
    if (isOwnStoryAuthor(group.authorId)) return false;
    const seen=new Set(authUser
      ? remoteStoryViews.filter(function (view) { return view.viewer_id===authUser.id; }).map(function (view) { return view.story_id; })
      : state.storyViews.map(function (view) { return view.storyId; }));
    return group.items.some(function (story) { return !seen.has(story.id); });
  }
  function makeStoryBubble(group) {
    const latest=group.items[group.items.length-1];
    const person=storyPerson(latest);
    const own=isOwnStoryAuthor(group.authorId);
    const wrapper=document.createElement('div');
    wrapper.className='story-group';
    const button=document.createElement('button');
    button.type='button';
    button.className='story-bubble '+(groupHasUnseen(group)?'is-unseen':'is-seen');
    button.dataset.action='view-story';
    button.dataset.id=group.authorId;
    button.setAttribute('aria-label',(own?t('addStory'):person.name)+', '+group.items.length+' '+t('storyOf').toLowerCase());
    const frame=document.createElement('span');
    frame.className='story-avatar';
    const image=document.createElement('img');
    image.alt='';
    image.loading='eager';
    const showImageFallback=function () {
      if (!image.isConnected || frame.querySelector('.story-avatar-fallback')) return;
      image.remove();
      const fallback=document.createElement('span');
      fallback.className='story-avatar-fallback';
      fallback.textContent=initials(person.name);
      frame.appendChild(fallback);
    };
    image.addEventListener('error',showImageFallback,{once:true});
    frame.appendChild(image);
    if (group.items.length>1) {
      const count=document.createElement('span');
      count.className='story-bubble-count';
      count.textContent=String(group.items.length);
      frame.appendChild(count);
    }
    const label=document.createElement('span');
    label.textContent=own?t('addStory'):person.name.split(' ')[0];
    button.append(frame,label);
    wrapper.appendChild(button);
    storyPhotoUrl(group.items[group.items.length-1]).then(function (url) {
      if (url && image.isConnected) image.src=url;
      else showImageFallback();
    }).catch(showImageFallback);
    if (own) {
      const add=document.createElement('button');
      add.type='button';
      add.className='story-add-mini';
      add.dataset.action='new-story';
      add.setAttribute('aria-label',t('createStory'));
      add.innerHTML=iconUse('i-plus');
      wrapper.appendChild(add);
    }
    return wrapper;
  }
  async function loadRemoteStoryChallenges() {
    if (!authUser || !supabaseClient) {
      remoteStoryChallenges=[];
      return [];
    }
    const {data,error}=await supabaseClient.from('challenge_members')
      .select('challenge_id,challenges!inner(id,title,is_community,status)')
      .eq('user_id',authUser.id)
      .is('left_at',null)
      .eq('challenges.status','active')
      .eq('challenges.is_community',false);
    if(error)throw error;
    remoteStoryChallenges=(data||[]).map(function(row){
      const challenge=Array.isArray(row.challenges)?row.challenges[0]:row.challenges;
      return challenge?{id:challenge.id,title:challenge.title}:null;
    }).filter(Boolean);
    return remoteStoryChallenges;
  }

  async function loadRemoteStoryChallenges() {
    if (!authUser || !supabaseClient) { remoteStoryChallenges=[]; return []; }
    const {data,error}=await supabaseClient.from('challenge_members')
      .select('challenge_id,challenges!inner(id,title,is_community,status)')
      .eq('user_id',authUser.id).is('left_at',null)
      .eq('challenges.status','active').eq('challenges.is_community',false);
    if(error)throw error;
    remoteStoryChallenges=(data||[]).map(function(row){
      const challenge=Array.isArray(row.challenges)?row.challenges[0]:row.challenges;
      return challenge?{id:challenge.id,title:challenge.title}:null;
    }).filter(Boolean);
    return remoteStoryChallenges;
  }
  function renderStoryRail() {
    const rail=$('#storiesRail');
    if (!rail) return;
    const groups=groupedStories(activeStories());
    rail.replaceChildren();
    const own=groups.find(function (group) { return isOwnStoryAuthor(group.authorId); });
    if (own) rail.appendChild(makeStoryBubble(own));
    else {
      const add=document.createElement('button');
      add.type='button';
      add.className='story-bubble story-add';
      add.dataset.action='new-story';
      add.innerHTML='<span class="story-avatar">'+iconUse('i-plus')+'</span><span>'+escapeHtml(t('addStory'))+'</span>';
      rail.appendChild(add);
    }
    groups.filter(function (group) { return !isOwnStoryAuthor(group.authorId); }).forEach(function (group) {
      rail.appendChild(makeStoryBubble(group));
    });
    const select=$('#storyChallengeInput');
    if (select) {
      const field=select.closest('label');
      if (field) field.hidden=false;
      const value=select.value;
      if (authUser) {
        select.innerHTML='<option value="">'+(state.settings.language==='uk'?'Обери приватну команду':'Choose a private crew')+'</option>'+remoteStoryChallenges.map(function (ch) {
          return '<option value="'+escapeHtml(ch.id)+'">'+escapeHtml(ch.title)+'</option>';
        }).join('');
        select.value=remoteStoryChallenges.some(function (ch) { return ch.id===value; })?value:'';
        select.disabled=remoteStoryChallenges.length===0;
      } else {
        select.disabled=false;
        select.innerHTML='<option value="">'+(state.settings.language==='uk'?'Просто момент':'Just a moment')+'</option>'+state.challenges.filter(function (ch) { return ch.isJoined&&!ch.ended; }).map(function (ch) { return '<option value="'+escapeHtml(ch.id)+'">'+escapeHtml(challengeText(ch,'title'))+'</option>'; }).join('');
        select.value=value;
      }
    }  }
  function openStoryCreator(challengeId) {
    const todayPosts=state.stories.filter(function (story) { return story.authorId==='me' && Number(story.createdAt)>Date.now()-24*60*60*1000; }).length;
    if (!authUser && todayPosts>=STORY_MAX_DAILY_POSTS) return toast(t('storyLimit'),'warning');
    $('#storyForm').reset();
    selectedStoryFile=null;
    $('#storyPhotoPreview').hidden=true;
    $('#storyPhotoPreview').removeAttribute('src');
    $('#storyUploadLabel').textContent=t('choosePhoto');
    $('#publishStoryButton').disabled=true;
    const expiryHint=$('#storyExpiryHint');
    if (expiryHint) expiryHint.textContent=authUser
      ? (state.settings.language==='uk'?'Історію побачать учасники обраного приватного челенджу протягом 24 годин.':'Your Story will be visible only to members of the selected private challenge for 24 hours.')
      : t('storyExpiryHint');
    if (storyDraftPreviewUrl) { URL.revokeObjectURL(storyDraftPreviewUrl); storyDraftPreviewUrl=null; }
    renderStoryRail();
    if(challengeId)$('#storyChallengeInput').value=challengeId;
    openDialog('storyCreateDialog');
  }
  async function markStorySeen(storyId) {
    if (authUser && supabaseClient) {
      if (remoteStoryViews.some(function (view) { return view.story_id===storyId && view.viewer_id===authUser.id; })) return;
      remoteStoryViews.push({story_id:storyId,viewer_id:authUser.id,viewed_at:new Date().toISOString()});
      renderStoryReactions(storyPlaybackList[currentStoryIndex]);
      const {error}=await supabaseClient.from('story_views').insert({story_id:storyId,viewer_id:authUser.id});
      if (error && error.code!=='23505') {
        console.warn('Could not save Story view.',error);
        remoteStoryViews=remoteStoryViews.filter(function(view){return !(view.story_id===storyId && view.viewer_id===authUser.id);});
      }
      return;
    }
    if (!state.storyViews.some(function (view) { return view.storyId===storyId; })) {
      state.storyViews.push({storyId:storyId,viewerId:'me',viewedAt:Date.now()});
      state.storyViews=state.storyViews.slice(-500);
      persist();
    }
  }
  function stopStoryPlayback() {
    if (storyPlaybackTimer) window.clearTimeout(storyPlaybackTimer);
    storyPlaybackTimer=null;
  }
  function renderStoryReactions(story) {
    const bar=$('#storyReactionBar');
    if (!bar) return;
    const hasStory=Boolean(story);
    const ownStory=hasStory && isOwnStoryAuthor(story.authorId);
    const reactions=hasStory&&story.remote?remoteStoryReactions:state.storyReactions;
    const currentUser=hasStory&&story.remote&&authUser?authUser.id:'me';
    bar.hidden=!hasStory;
    Array.from(bar.querySelectorAll('.story-reaction-button')).forEach(function(button){
      const key=button.dataset.reaction;
      const selected=!ownStory && reactions.some(function(item){return (item.story_id||item.storyId)===story.id && (item.user_id||item.userId)===currentUser && item.reaction===key;});
      const count=hasStory?reactions.filter(function(item){return (item.story_id||item.storyId)===story.id && item.reaction===key;}).length:0;
      button.disabled=ownStory || !hasStory;
      button.classList.toggle('is-selected',selected);
      button.setAttribute('aria-pressed',String(selected));
      button.setAttribute('aria-label',t(({heart:'reactionHeart',fire:'reactionFire',muscle:'reactionMuscle',clap:'reactionClap'})[key] || 'reactionHeart')+(count?' · '+count:''));
      const countNode=$('[data-reaction-count]',button);
      if(countNode)countNode.textContent=count?String(count):'';
    });
    const viewStats=$('#storyViewsStats');
    const viewCount=$('#storyViewsCount');
    if(viewStats && viewCount){
      viewStats.hidden=!ownStory;
      viewCount.textContent=ownStory?String((story.remote?remoteStoryViews.filter(function(view){return view.story_id===story.id && view.viewer_id!==authUser.id;}).length:state.storyViews.filter(function(view){return view.storyId===story.id && view.viewerId && view.viewerId!=='me';}).length)):'0';
    }
  }
  async function toggleStoryReaction(reaction) {
    const story=storyPlaybackList[currentStoryIndex];
    if(!story || isOwnStoryAuthor(story.authorId) || !['heart','fire','muscle','clap'].includes(reaction))return;
    if (story.remote && authUser && supabaseClient) {
      const existing=remoteStoryReactions.find(function(item){return item.story_id===story.id && item.user_id===authUser.id;});
      if (existing && existing.reaction===reaction) {
        const {error}=await supabaseClient.from('story_reactions').delete().eq('story_id',story.id).eq('user_id',authUser.id);
        if (error) { console.error('Could not remove Story reaction.',error); return toast(error.message,'warning'); }
        remoteStoryReactions=remoteStoryReactions.filter(function(item){return !(item.story_id===story.id && item.user_id===authUser.id);});
      } else {
        const {data,error}=await supabaseClient.from('story_reactions').upsert({story_id:story.id,user_id:authUser.id,reaction:reaction},{onConflict:'story_id,user_id'}).select('story_id,user_id,reaction').single();
        if (error) { console.error('Could not save Story reaction.',error); return toast(error.message,'warning'); }
        remoteStoryReactions=remoteStoryReactions.filter(function(item){return !(item.story_id===story.id && item.user_id===authUser.id);});
        if (data) remoteStoryReactions.push(data);
      }
      renderStoryReactions(story);
      return;
    }
    const index=state.storyReactions.findIndex(function(item){return item.storyId===story.id && item.userId==='me';});
    if(index>=0 && state.storyReactions[index].reaction===reaction)state.storyReactions.splice(index,1);
    else if(index>=0)state.storyReactions[index].reaction=reaction;
    else state.storyReactions.push({storyId:story.id,userId:'me',reaction:reaction,createdAt:Date.now()});
    state.storyReactions=state.storyReactions.slice(-1000);
    persist();
    renderStoryReactions(story);
  }
  async function renderCurrentStory() {
    stopStoryPlayback();
    while (currentStoryIndex<storyPlaybackList.length && Number(storyPlaybackList[currentStoryIndex].createdAt)<=Date.now()-24*60*60*1000) currentStoryIndex++;
    if (currentStoryIndex>=storyPlaybackList.length) {
      closeDialog($('#storyViewDialog'));
      storyPlaybackList=[];
      return;
    }
    const story=storyPlaybackList[currentStoryIndex];
    const person=storyPerson(story);
    const image=$('#storyViewImage');
    image.hidden=false;
    image.onerror=function(){image.hidden=true;toast(t('storyNoPhoto'),'warning');};
    image.removeAttribute('src');
    $('#storyViewAuthor').textContent=person.name+' · '+storyAgeLabel(story.createdAt);
    $('#storyViewCaption').textContent=state.settings.language==='uk' && story.captionUk?story.captionUk:(story.caption||'');
    $('#storyDemoBadge').hidden=Boolean(story.remote)||!story.demo;
    image.alt=(state.settings.language==='uk' && story.captionUk?story.captionUk:(story.caption||'')) || (state.settings.language==='uk'?'Фото історії від ':'Story photo by ')+person.name;
    const challenge=!story.remote&&story.challengeId&&getChallenge(story.challengeId);
    $('#storyViewChallenge').textContent=challenge?challengeText(challenge,'title'):'';
    const own=isOwnStoryAuthor(story.authorId);
    $('#storyCheerButton').hidden=own||Boolean(story.remote);
    $('#storyCheerButton').disabled=!own&&hasCheeredToday(story.authorId);
    $('#storyCheerLabel').textContent=!own&&hasCheeredToday(story.authorId)?t('cheerSentShort'):t('kudos');
    $('#storyDeleteButton').hidden=!own;
    $('#storyDeleteButton').dataset.id=story.id;
    renderStoryReactions(story);
    $('#storyProgress').innerHTML=storyPlaybackList.map(function (item,index) {
      return '<span class="story-progress-segment '+(index<currentStoryIndex?'is-complete':index===currentStoryIndex?'is-current':'')+'"><i></i></span>';
    }).join('');
    const fill=$('.is-current i',$('#storyProgress'));
    if (fill) {
      fill.style.animationDuration=STORY_DURATION_MS+'ms';
      if (state.settings.reduceMotion || (window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)) fill.style.width='100%';
    }
    if (!own) markStorySeen(story.id);
    renderStoryRail();
    storyPhotoUrl(story).then(function (url) {
      if (url && storyPlaybackList[currentStoryIndex]===story) image.src=url;
      else if (!url) image.hidden=true;
    }).catch(function () { image.hidden=true; toast(t('storyNoPhoto'),'warning'); });
    storyPlaybackTimer=window.setTimeout(function () { nextStory(); },STORY_DURATION_MS);
  }
  function storyAgeLabel(createdAt) {
    const minutes=Math.max(0,Math.floor((Date.now()-Number(createdAt))/60000));
    if (minutes<1) return state.settings.language==='uk'?'Щойно':'Just now';
    if (minutes<60) return state.settings.language==='uk'?minutes+' хв тому':minutes+'m ago';
    const hours=Math.floor(minutes/60);
    return state.settings.language==='uk'?hours+' год тому':hours+'h ago';
  }
  function openStoryForUser(authorId) {
    const groups=groupedStories(activeStories());
    const start=groups.findIndex(function (group) { return group.authorId===authorId; });
    if (start<0) return toast(t('storyExpired'));
    storyPlaybackList=groups.slice(start).reduce(function (all,group) { return all.concat(group.items); },[]);
    currentStoryIndex=0;
    openDialog('storyViewDialog');
    renderCurrentStory();
  }
  function nextStory() {
    stopStoryPlayback();
    currentStoryIndex++;
    renderCurrentStory();
  }
  function previousStory() {
    stopStoryPlayback();
    if (currentStoryIndex>0) currentStoryIndex--;
    renderCurrentStory();
  }
  async function compressStoryImage(file) {
    if (!file || !file.type || !file.type.startsWith('image/')) throw new Error('Not an image');
    if (file.size>STORY_MAX_UPLOAD_BYTES) throw new Error('Image exceeds upload size limit');
    const bitmap=window.createImageBitmap ? await window.createImageBitmap(file,{imageOrientation:'from-image'}).catch(function () { return null; }) : null;
    let imageSource=bitmap;
    if (!imageSource) {
      imageSource=await new Promise(function (resolve,reject) {
        const reader=new FileReader();
        reader.onerror=function () { reject(reader.error || new Error('Could not read photo')); };
        reader.onload=function () {
          const img=new Image();
          img.onload=function () { resolve(img); };
          img.onerror=function () { reject(new Error('Could not decode photo')); };
          img.src=reader.result;
        };
        reader.readAsDataURL(file);
      });
    }
    const width=imageSource.width||imageSource.naturalWidth;
    const height=imageSource.height||imageSource.naturalHeight;
    if (!width || !height) throw new Error('Photo has invalid dimensions');
    const max=1440,scale=Math.min(1,max/Math.max(width,height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(width*scale));
    canvas.height=Math.max(1,Math.round(height*scale));
    const context=canvas.getContext('2d',{alpha:false});
    if (!context) throw new Error('Canvas is unavailable');
    context.drawImage(imageSource,0,0,canvas.width,canvas.height);
    if (bitmap) bitmap.close();
    return new Promise(function (resolve,reject) {
      canvas.toBlob(function (blob) { if (blob) resolve(blob); else reject(new Error('Could not compress photo')); },'image/jpeg',.82);
    });
  }
  async function deleteStory(id) {
    const remoteStory=remoteStories.find(function(item){return item.id===id;});
    if (remoteStory && authUser && supabaseClient) {
      const {data,error}=await supabaseClient.functions.invoke('delete-story',{body:{storyId:id}});
      if (error || (data && data.error)) {
        console.error('Could not delete remote Story.',error||data);
        return toast((data&&data.error)||(error&&error.message)||t('authGenericError'),'warning');
      }
      closeDialog($('#quickDialog'));
      closeDialog($('#storyViewDialog'));
      await loadRemoteStories();
      toast(t('storyDeleted'));
      return;
    }
    const story=state.stories.find(function (item) { return item.id===id; });
    if (!story || story.authorId!=='me') return;
    state.stories=state.stories.filter(function (item) { return item.id!==id; });
    state.storyViews=state.storyViews.filter(function (view) { return view.storyId!==id; });
    state.storyReactions=state.storyReactions.filter(function (reaction) { return reaction.storyId!==id; });
    persist();
    deleteStoryPhoto(story.photoKey||story.id);
    closeDialog($('#quickDialog'));
    closeDialog($('#storyViewDialog'));
    render();
    toast(t('storyDeleted'));
  }
  function confirmDeleteStory(id) {
    pendingDeleteStoryId=id;
    showQuick(t('deleteStory'),'<p>'+t('storyDeleteConfirm')+'</p>','<button class="button button-secondary" type="button" data-action="close-quick">'+t('cancel')+'</button><button class="button button-primary" type="button" data-action="confirm-delete-story" data-id="'+escapeHtml(id)+'">'+t('deleteStory')+'</button>');
  }
  function sendStoryCheer() {
    const story=storyPlaybackList[currentStoryIndex];
    if (!story || isOwnStoryAuthor(story.authorId) || story.remote) return;
    sendKudos(story.authorId);
  }
  function renderToday() {
    const list=$('#todayChallengeList'), empty=$('#todayEmpty');
    const active=state.challenges.filter(function (item) { return item.isJoined && !item.ended; }).sort(function (a,b) { return Number(hasCheckedInToday(a.id))-Number(hasCheckedInToday(b.id)); });
    list.innerHTML=active.map(challengeCardHtml).join('');
    empty.hidden=active.length>0;
    renderStoryRail();
    renderWeekChart();
    const crewAvatars=$('#homeCrewAvatars');
    const visibleCrewFriends=crew.filter(function (person) { return person.id!=='me' && !state.blockedUsers.includes(person.id); });
    crewAvatars.innerHTML=visibleCrewFriends.slice(0,4).map(function (person) { return avatarHtml(person,true); }).join('') + (visibleCrewFriends.length>4?'<span class="avatar-stack-more">+'+(visibleCrewFriends.length-4)+'</span>':'');
    setText('#crewPulseCopy',state.settings.language==='uk'?'Команда вже зробила кілька маленьких кроків цього тижня.':'Your crew has already made a few small wins this week.');
  }

  const exploreTemplates = [
    { id:'explore-steps',title:'10,000 Steps a Day',titleUk:'10 000 кроків щодня',category:'Activity',duration:14,goal:'Get outside and walk 10,000 steps, at your own pace.',goalUk:'Вийди на прогулянку та пройди 10 000 кроків у комфортному темпі.',description:'A little more movement, fresh air, and a reason to take the long way home.',descriptionUk:'Трохи більше руху, свіжого повітря та привід пройтися довшим маршрутом.',members:38,owner:'Mia Chen',popularity:98 },
    { id:'explore-water',title:'Drink 6 Glasses of Water',titleUk:'Випий 6 склянок води',category:'Wellness',duration:21,goal:'Drink six glasses of water throughout the day.',goalUk:'Рівномірно випий шість склянок води протягом дня.',description:'Build a simple hydration rhythm and feel the difference.',descriptionUk:'Сформуй просту звичку пити воду та відчуй різницю.',members:29,owner:'Sam Rivera',popularity:93 },
    { id:'explore-reading',title:'Read 10 Pages',titleUk:'Прочитай 10 сторінок',category:'Learning',duration:7,goal:'Read at least 10 pages every day.',goalUk:'Щодня читай щонайменше 10 сторінок.',description:'Make a little room for reading before the day gets busy.',descriptionUk:'Знайди трохи часу для читання до того, як день стане насиченим.',members:45,owner:'Jordan Davis',popularity:91 },
    { id:'explore-morning',title:'One Phone-Free Hour',titleUk:'Година без телефону',category:'Lifestyle',duration:7,goal:'Keep the first hour of your morning free from your phone.',goalUk:'Проведи першу годину ранку без телефону.',description:'Start the day with intention instead of notifications.',descriptionUk:'Почни день усвідомлено, а не з нескінченних сповіщень.',members:21,owner:'Noah Kim',popularity:87 },
    { id:'explore-art',title:'Create Something Daily',titleUk:'Створюй щось щодня',category:'Creativity',duration:14,goal:'Draw, write, build, or make one small thing.',goalUk:'Малюй, пиши, конструюй або створюй щось невелике.',description:'Give your creativity ten minutes of attention each day.',descriptionUk:'Приділяй творчості десять хвилин щодня.',members:17,owner:'Mia Chen',popularity:82 },
    { id:'explore-words',title:'Learn 5 New Words',titleUk:'Вивчи 5 нових слів',category:'Learning',duration:30,goal:'Learn five new words and use at least one of them.',goalUk:'Вивчай п’ять нових слів і використовуй хоча б одне з них.',description:'A small daily language habit that adds up over a month.',descriptionUk:'Невелика мовна звичка, яка з часом дає великий результат.',members:31,owner:'Alex Morgan',popularity:80,photo:photos.Vocabulary },
    { id:'explore-stretch',title:'Stretch for 5 Minutes',titleUk:'Потягнися 5 хвилин',category:'Activity',duration:14,goal:'Take five gentle minutes to stretch and reset your body.',goalUk:'Приділи п’ять спокійних хвилин розтяжці та відновленню сил.',description:'A low-pressure movement ritual that fits into even the busiest day.',descriptionUk:'Легка рухова звичка, для якої знайдеться час навіть у насичений день.',members:26,owner:'Noah Kim',popularity:95,tag:'new' },
    { id:'explore-language',title:'Practice a Language for 10 Minutes',titleUk:'10 хвилин мовної практики',category:'Learning',duration:14,goal:'Read, listen, or speak a language for ten focused minutes.',goalUk:'Читай, слухай або практикуй розмову іноземною мовою десять хвилин.',description:'Small, repeatable practice beats a perfect plan you never start.',descriptionUk:'Коротка регулярна практика корисніша за ідеальний план, який так і не почнеш.',members:22,owner:'Mia Chen',popularity:89,tag:'new' },
    { id:'explore-pause',title:'Take a Mindful Pause',titleUk:'Зроби усвідомлену паузу',category:'Wellness',duration:7,goal:'Take a quiet moment to breathe, reset, and notice how you feel.',goalUk:'Зроби тиху паузу, подихай і зверни увагу на власний стан.',description:'A small reset can change the pace of the whole day.',descriptionUk:'Коротке перезавантаження може змінити настрій усього дня.',members:34,owner:'Sam Rivera',popularity:92,tag:'new' },
    { id:'explore-plan',title:'Plan Tomorrow Tonight',titleUk:'Сплануй завтра сьогодні',category:'Lifestyle',duration:7,goal:'Write down one priority and one small step for tomorrow.',goalUk:'Запиши один головний пріоритет і один невеликий крок на завтра.',description:'Close the day with a little clarity and a calmer morning.',descriptionUk:'Завершуй день із ясністю, щоб ранок був спокійнішим.',members:18,owner:'Jordan Davis',popularity:84,tag:'new' }
  ];
  function isJoined(id) {
    const item=getChallenge(id);
    return Boolean(item && item.isJoined);
  }
  function renderExplore() {
    const search=($('#exploreSearch')?.value || '').trim().toLowerCase();
    const sort=$('#exploreSort')?.value || 'popular';
    let items=exploreTemplates.filter(function (item) {
      const matchesCategory=currentFilter==='All' || item.category===currentFilter;
      const searchable=[item.title,item.titleUk,item.goal,item.goalUk,item.description,item.descriptionUk,item.category].filter(Boolean).join(' ').toLowerCase();
      return matchesCategory && searchable.includes(search);
    });
    if (sort==='shortest') items.sort(function (a,b) { return a.duration-b.duration; });
    else if (sort==='longest') items.sort(function (a,b) { return b.duration-a.duration; });
    else items.sort(function (a,b) { return b.popularity-a.popularity; });
    setText('#exploreCount',items.length+' '+(state.settings.language==='uk'?'челенджів':'challenges'));
    $('#exploreGrid').innerHTML=items.map(function (item) {
      const catColor=({Activity:'#78d9c4',Learning:'#b99aff',Wellness:'#83c9ff',Lifestyle:'#f1c57a',Creativity:'#ee9ac0'})[item.category];
      const badge=item.tag==='new'?t('justAdded'):(item.popularity>=94?t('popularPick'):'');
      return '<article class="explore-card" style="--photo:url(&quot;' + (item.photo || imageFor(item.category)) + '&quot;);--category-color:' + catColor + '">' +
        '<div class="explore-card-top"><span class="category-pill"><i></i>' + categoryName(item.category) + '</span><div class="explore-card-pills">' +
        (badge?'<span class="explore-badge '+(item.tag==='new'?'new':'popular')+'">'+badge+'</span>':'') +
        '<span class="duration-pill">' + item.duration + ' ' + t('days') + '</span></div></div>' +
        '<div class="explore-card-bottom"><h3>' + escapeHtml(challengeText(item,'title')) + '</h3><p>' + escapeHtml(challengeText(item,'description')) + '</p>' +
        '<div class="explore-card-footer"><span>' + item.members + ' ' + t('peopleJoined') + '</span><strong>' + escapeHtml(item.owner) + '</strong></div>' +
        '<div class="explore-card-actions"><button class="button button-secondary" type="button" data-action="details" data-id="' + item.id + '">' + t('details') + '</button>' +
        '<button class="button button-primary" type="button" data-action="' + (isJoined(item.id)?'details':'join') + '" data-id="' + item.id + '">' + (isJoined(item.id)?t('viewChallenge'):t('joinChallenge')) + '</button></div></div></article>';
    }).join('');
    $('#exploreEmpty').hidden=items.length>0;
  }
  function renderCreatePreview() {
    const category=$('#challengeCategoryInput').value;
    const title=$('#challengeNameInput').value.trim() || (state.settings.language==='uk'?'Твій челендж':'Your challenge');
    const goal=$('#challengeGoalInput').value.trim() || (state.settings.language==='uk'?'Одна невелика дія щодня.':'One small action, every day.');
    const duration=$('#challengeDurationInput').value;
    $('#previewTitle').textContent=title;
    $('#previewGoal').textContent=goal;
    $('#previewCategory').textContent=categoryName(category).toUpperCase();
    $('#previewDuration').textContent=duration+' '+t('days');
    $('#createPreviewPhoto').style.backgroundImage='url("' + imageFor(category) + '")';
    $('#previewIcon').innerHTML=iconUse(categoryIcons[category] || 'i-spark');
  }
  function hasCheeredToday(id) {
    const today=localDay();
    return state.cheerHistory.some(function (item) {
      return item.toUserId===id && item.day===today;
    }) || state.activities.some(function (item) {
      return item.type==='kudos' && item.toUserId===id && item.day===today;
    });
  }
  function renderCrewCheers() {
    const container=$('#crewCheersFeed');
    if (!container) return;
    const entries=state.cheerHistory.filter(function (item) {
      return item.toUserId && !state.blockedUsers.includes(item.toUserId);
    }).slice(0,100);
    container.innerHTML=entries.length?entries.map(function (item) {
      const person=getMember(item.toUserId);
      const when=item.day===localDay()?t('today'):dateLabel(new Date(item.day+'T12:00:00'));
      return '<article class="cheer-feed-item"><span class="cheer-feed-icon">'+iconUse('i-spark')+'</span><span class="cheer-feed-copy"><strong>'+t('youCheered')+' '+escapeHtml(person.name)+'</strong><small>'+escapeHtml(when)+'</small></span><span class="cheer-feed-tag">'+iconUse('i-heart')+'</span></article>';
    }).join(''):'<div class="cheer-empty"><span class="cheer-empty-icon">'+iconUse('i-heart')+'</span><strong>'+t('cheersEmpty')+'</strong><p>'+t('cheersEmptyCopy')+'</p></div>';
    setText('#crewCheersCount',String(entries.length));
  }
  function renderCrew() {
    $('#crewMemberList').innerHTML=crew.filter(function (person) { return !state.blockedUsers.includes(person.id); }).map(function (person) {
      const me=person.id==='me';
      const last=me?(state.settings.language==='uk'?'Ти':'You'):person.status;
      const cheered=!me && hasCheeredToday(person.id);
      return '<div class="member-item">' + avatarHtml(person,true) + '<div class="member-info"><strong>' + escapeHtml(me?state.user.name:person.name) + '</strong><small>' + escapeHtml(me?state.user.handle:person.handle) + '</small></div><span class="member-state">' + escapeHtml(last) + '</span>' +
        (me?'':'<div class="member-actions"><button class="member-kudos '+(cheered?'is-sent':'')+'" type="button" data-action="kudos" data-id="' + person.id + '" '+(cheered?'disabled':'')+' aria-label="' + t('sendKudos') + ': ' + escapeHtml(person.name) + '">' + iconUse('i-spark') + '<span>' + (cheered?t('cheerSentShort'):t('kudos')) + '</span></button><button class="member-block" type="button" data-action="block" data-id="' + person.id + '" aria-label="' + t('blockUser') + ' ' + escapeHtml(person.name) + '" title="' + t('blockUser') + '">' + iconUse('i-lock') + '</button></div>') + '</div>';
    }).join('');
    const ranking=[
      {id:'mia',score:18},{id:'me',score:16},{id:'sam',score:14},{id:'jordan',score:12},{id:'noah',score:9}
    ].filter(function(row){return row.id==='me' || !state.blockedUsers.includes(row.id);}).sort(function (a,b) { return b.score-a.score; });
    $('#crewLeaderboard').innerHTML='<div class="leaderboard-list">' + ranking.map(function (row,index) {
      const person=getMember(row.id);
      return '<div class="leader-row"><span class="leader-rank ' + (index===0?'first':'') + '">' + (index+1) + '</span>' + avatarHtml(person,true) + '<span class="leader-copy"><strong>' + escapeHtml(row.id==='me'?state.user.name:person.name) + '</strong><small>' + (row.id==='me'?t('yourProgress'):t('crewMember')) + '</small></span><strong class="leader-score">' + row.score + ' <small>XP</small></strong></div>';
    }).join('') + '</div>';
    renderCrewCheers();
  }
  function renderProfile() {
    const all=state.checkins.filter(function (item) { return item.demo!==true; }).length, streaks=state.challenges.filter(function (item) { return item.isJoined; }).map(function (item) { return currentStreak(item.id); });
    const longest=Math.max(0,...streaks);
    const stats=[
      {value:all,label:t('totalCheckins')},
      {value:longest,label:t('bestStreak')},
      {value:state.challenges.filter(function (item) { return item.isJoined; }).length,label:t('challengesJoined')},
      {value:crew.filter(function (person) { return person.id==='me' || !state.blockedUsers.includes(person.id); }).length,label:t('crewMembers')}
    ];
    $('#profileStats').innerHTML=stats.map(function (item) { return '<div class="profile-stat"><strong>' + item.value + '</strong><span>' + escapeHtml(item.label) + '</span></div>'; }).join('');
    const achievements=[
      {icon:'i-flame',name:t('firstSteps'),description:t('firstStepsCopy'),earned:all>0},
      {icon:'i-calendar',name:t('showedUp'),description:t('showedUpCopy'),earned:all>=5},
      {icon:'i-users',name:t('teamPlayer'),description:t('teamPlayerCopy'),earned:state.challenges.some(function (item) { return item.isJoined && item.memberIds.filter(function (memberId) { return memberId==='me' || !state.blockedUsers.includes(memberId); }).length>1; })},
      {icon:'i-trophy',name:t('steadyWins'),description:t('steadyWinsCopy'),earned:longest>=5}
    ];
    $('#achievementGrid').innerHTML=achievements.map(function (item) {
      return '<div class="achievement" style="opacity:' + (item.earned?'1':'.48') + '"><span class="achievement-icon">' + iconUse(item.icon) + '</span><span><strong>' + escapeHtml(item.name) + '</strong><small>' + escapeHtml(item.description) + '</small></span></div>';
    }).join('');
    const latest=state.checkins.slice().sort(function (a,b) { return b.day.localeCompare(a.day); }).slice(0,4);
    $('#profileActivity').innerHTML=latest.length?latest.map(function (entry) {
      const challenge=getChallenge(entry.challengeId) || exploreTemplates.find(function (item) { return item.id===entry.challengeId; });
      return '<div class="activity-item"><span class="activity-icon">' + iconUse('i-check') + '</span><span><strong>' + escapeHtml(challenge?challengeText(challenge,'title'):t('dailyCheckin')) + '</strong><small>' + dateLabel(new Date(entry.day+'T12:00:00')) + (entry.demo?' · '+t('sampleActivity'):' · '+t('youCheckedIn')) + '</small>' + (entry.note?'<small class="activity-private-note">' + iconUse('i-lock') + escapeHtml(entry.note) + '</small>':'') + '</span></div>';
    }).join(''):'<p class="dialog-hint">' + t('noRecentActivity') + '</p>';
  }
  function renderNotifications() {
    const list=[
      {icon:'i-flame',title:t('miaStreak'),copy:t('miaStreakCopy'),time:t('today')},
      {icon:'i-users',title:t('samInvite'),copy:t('samInviteCopy'),time:t('yesterday')},
      {icon:'i-trophy',title:t('crewWin'),copy:t('crewWinCopy'),time:t('twoDaysAgo')}
    ];
    $('#notificationList').innerHTML=list.map(function (item) {
      return '<div class="notification-item"><span class="notification-item-icon">' + iconUse(item.icon) + '</span><span><strong>' + item.title + '</strong><p>' + item.copy + '</p><small>' + item.time + '</small></span></div>';
    }).join('');
  }

  function renderTask(name, targetSelector, task) {
    try {
      task();
      const target=$(targetSelector);
      const stale=target && $('.render-error-note',target);
      if (stale) stale.remove();
    }
    catch (error) {
      console.error('CheckInCrew render task failed: ' + name, error);
      const target=$(targetSelector);
      if (!target) return;
      let note=$('.render-error-note',target);
      if (!note) {
        note=document.createElement('p');
        note.className='render-error-note';
        note.setAttribute('role','status');
        target.prepend(note);
      }
      note.textContent=state.settings.language==='uk'
        ? 'Цей блок тимчасово недоступний. Інші частини застосунку продовжують працювати.'
        : 'This section is temporarily unavailable. The rest of the app is still working.';
    }
  }
  function render() {
    renderTask('preferences','#page-today',applyPreferences);
    renderTask('header','#page-today',renderHeader);
    renderTask('today','#page-today',renderToday);
    renderTask('weekly-mission','#weeklyMission',renderWeeklyMission);
    renderTask('explore','#page-explore',renderExplore);
    renderTask('create','#page-create',renderCreatePreview);
    renderTask('crew','#page-crew',renderCrew);
    renderTask('profile','#page-profile',renderProfile);
    renderTask('notifications','#notificationsDialog',renderNotifications);
    renderAuthUi();
  }

  function showPage(page, updateHash) {
    const allowed=['today','explore','create','crew','profile'];
    if (!allowed.includes(page)) page='today';
    const current=$('.page-section.active');
    if (current && current.id==='page-'+page) return;
    $$('.page-section').forEach(function (section) {
      const active=section.dataset.pageView===page;
      section.classList.toggle('active',active);
      section.hidden=!active;
    });
    $$('[data-page]').forEach(function (button) {
      const active=button.dataset.page===page;
      button.classList.toggle('active',active);
      if (button.classList.contains('tab-item')) {
        if (active) button.setAttribute('aria-current','page');
        else button.removeAttribute('aria-current');
      }
    });
    currentPage=page;
    if (updateHash!==false && location.hash!=='#'+page) history.pushState({page:page},'', '#'+page);
    const next=$('#page-'+page);
    const systemReduceMotion=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const reduceMotion=Boolean(state.settings.reduceMotion || systemReduceMotion);
    if (!reduceMotion && next && typeof next.animate==='function') {
      const animation=next.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
      animation.onfinish=function () { animation.cancel(); };
    }
    window.scrollTo({top:0,behavior:reduceMotion?'auto':'smooth'});
  }
  function openDialog(id) {
    const dialog=document.getElementById(id);
    if (!dialog) return;
    if (typeof dialog.showModal==='function') dialog.showModal();
    else dialog.setAttribute('open','');
  }
  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close==='function') dialog.close();
    else dialog.removeAttribute('open');
  }
  function toast(message,type) {
    const region=$('#toastRegion');
    if (!region) return;
    const node=document.createElement('div');
    node.className='toast';
    node.innerHTML=iconUse(type==='warning'?'i-spark':'i-check') + '<span>' + escapeHtml(message) + '</span>';
    region.appendChild(node);
    window.setTimeout(function () { node.remove(); },3000);
  }
  function showQuick(title,body,actions) {
    const content=$('#quickDialogContent');
    content.innerHTML='<span class="eyebrow">' + t('checkinCrew') + '</span><h2 id="quickDialogTitle">' + escapeHtml(title) + '</h2><p class="dialog-lead">' + body + '</p><div class="dialog-actions">' + actions + '</div>';
    openDialog('quickDialog');
  }
  function getOrCreateChallengeFromTemplate(template) {
    let item=getChallenge(template.id);
    if (!item) {
      item=Object.assign({},template,{isJoined:false,ownerId:'community',memberIds:[],startDate:localDay(),groupCheckins:template.members,popularity:template.popularity});
      state.challenges.push(item);
      persist();
    }
    return item;
  }
  function openChallenge(id) {
    const template=exploreTemplates.find(function (item) { return item.id===id; });
    const challenge=getChallenge(id) || (template?getOrCreateChallengeFromTemplate(template):null);
    if (!challenge) return;
    activeChallengeId=id;
    const joined=Boolean(challenge.isJoined);
    const checked=hasCheckedInToday(id);
    const image=challenge.photo || imageFor(challenge.category);
    const visibleMemberIds=(challenge.memberIds||[]).filter(function (memberId) { return !state.blockedUsers.includes(memberId); });
    const content=$('#challengeDialogContent');
    content.innerHTML='<div class="challenge-dialog-hero" style="--photo:url(&quot;' + image + '&quot;)"><span class="challenge-category">' + categoryName(challenge.category) + '</span><h2 id="challengeDialogTitle">' + escapeHtml(challengeText(challenge,'title')) + '</h2></div>' +
      '<div class="challenge-dialog-body"><div class="detail-stats"><div class="detail-stat"><strong>' + challenge.duration + '</strong><small>' + t('daysDuration') + '</small></div><div class="detail-stat"><strong>' + (visibleMemberIds.length || challenge.members || 1) + '</strong><small>' + t('peopleInCrew') + '</small></div><div class="detail-stat"><strong>' + progressFor(challenge) + '%</strong><small>' + t('yourProgress') + '</small></div></div>' +
      '<section class="detail-section"><h3>' + t('dailyAction') + '</h3><p>' + escapeHtml(challengeText(challenge,'goal')) + '</p></section>' +
      '<section class="detail-section"><h3>' + t('aboutThisChallenge') + '</h3><p>' + escapeHtml(challengeText(challenge,'description') || challengeText(challenge,'goal')) + '</p></section>' +
      '<section class="detail-section"><h3>' + t('peopleDoingIt') + '</h3><div class="detail-members">' + (visibleMemberIds.length?visibleMemberIds.slice(0,5).map(function (memberId) { return '<span class="detail-member">' + avatarHtml(getMember(memberId),true) + escapeHtml(memberId==='me'?state.user.name:getMember(memberId).name) + '</span>'; }).join(''):'<span class="detail-member">' + t('beTheFirst') + '</span>') + '</div></section>' +
      '<p class="dialog-hint">' + t('manualCheckinDisclaimer') + '</p>' +
      '<div class="dialog-actions">' +
      (joined?'<button class="button button-primary" type="button" data-action="checkin" data-id="' + id + '" ' + (checked?'disabled':'') + '>' + (checked?t('checkedIn'):t('checkInToday')) + '</button>':'<button class="button button-primary" type="button" data-action="join" data-id="' + id + '">' + t('joinChallenge') + '</button>') +
      '<button class="button button-secondary" type="button" data-action="share" data-id="' + id + '">' + t('shareChallenge') + '</button>' +
      (challenge.ownerId==='me' && totalChecks(challenge.id)===0?'<button class="button button-secondary" type="button" data-action="edit-challenge" data-id="' + id + '">' + t('editChallenge') + '</button>':'') +
      (challenge.ownerId==='me'?'<button class="button button-secondary" type="button" data-action="end" data-id="' + id + '">' + t('endChallenge') + '</button>':'') +
      (joined && challenge.ownerId!=='me'?'<button class="button button-secondary" type="button" data-action="leave" data-id="' + id + '">' + t('leaveChallenge') + '</button>':'') +
      '</div><div class="about-links"><button type="button" data-action="report" data-id="' + id + '">' + t('reportChallenge') + '</button></div></div>';
    openDialog('challengeDialog');
  }
  function openCheckin(id) {
    const challenge=getChallenge(id);
    if (!challenge || !challenge.isJoined) return toast(t('joinFirst'));
    if (hasCheckedInToday(id)) return toast(t('checkinDone'));
    if ($('#challengeDialog').open) closeDialog($('#challengeDialog'));
    activeChallengeId=id;
    $('#checkinChallengeId').value=id;
    $('#checkinDialogDescription').textContent=challenge.title+' · '+challenge.goal;
    $('#checkinNote').value='';
    openDialog('checkinDialog');
  }
  function showCheckinCelebration(challenge) {
    const streak=currentStreak(challenge.id);
    const progress=progressFor(challenge);
    const nextMilestone=[3,7,14,30,60,100].find(function(value){return value>streak;}) || (streak+10);
    const title=streak>=7?t('weekStreakTitle'):(streak>=3?t('threeDayStreakTitle'):t('checkinCelebrationTitle'));
    const sub=streak>=3
      ? (state.settings.language==='uk'?'Твоя регулярність — це результат маленьких рішень. Продовжуй у власному темпі.':'Your consistency is made of small decisions. Keep moving at your own pace.')
      : t('checkinCelebrationCopy');
    $('#quickDialogContent').innerHTML='<div class="checkin-celebration"><span class="eyebrow">'+t('dailyPromise')+'</span><div class="celebration-orbit"><span class="celebration-check">'+iconUse('i-check')+'</span><i></i><i></i><i></i></div><h2 id="quickDialogTitle">'+title+'</h2><p class="dialog-lead">'+escapeHtml(sub)+'</p><div class="celebration-metrics"><div><strong>'+streak+'</strong><small>'+t('streakLabel')+'</small></div><div><strong>'+progress+'%</strong><small>'+t('challengeProgressLabel')+'</small></div><div><strong>'+Math.max(0,nextMilestone-streak)+'</strong><small>'+t('nextMilestoneLabel')+'</small></div></div><div class="celebration-progress"><span style="width:'+progress+'%"></span></div><p class="celebration-challenge">'+escapeHtml(challengeText(challenge,'title'))+'</p></div><div class="celebration-share-action"><button class="button button-secondary button-full" type="button" data-action="share-checkin-story" data-id="'+escapeHtml(challenge.id)+'"><svg><use href="#i-image"/></svg><span>'+t('shareYourMoment')+'</span></button></div><div class="dialog-actions"><button class="button button-secondary" type="button" data-action="close-quick">'+t('continueLabel')+'</button><button class="button button-primary" type="button" data-action="celebrate-crew">'+t('seeCrewLabel')+'</button></div>';
    openDialog('quickDialog');
  }
  function saveCheckin(event) {
    event.preventDefault();
    const id=$('#checkinChallengeId').value;
    if (hasCheckedInToday(id)) { closeDialog($('#checkinDialog')); return toast(t('checkinDone')); }
    const challenge=getChallenge(id);
    if (!challenge || !challenge.isJoined) return toast(t('joinFirst'));
    const note=$('#checkinNote').value.trim();
    state.checkins.push({id:'c-'+Date.now(),challengeId:id,day:localDay(),note:note,demo:false});
    state.activities.unshift({id:'a-'+Date.now(),type:'checkin',challengeId:id,day:localDay(),note:note});
    persist();
    closeDialog($('#checkinDialog'));
    render();
    showCheckinCelebration(challenge);
  }
  function joinChallenge(id) {
    const challenge=getChallenge(id) || exploreTemplates.find(function (item) { return item.id===id; });
    if (!challenge) return;
    const item=getOrCreateChallengeFromTemplate(challenge);
    if (item.isJoined) { closeDialog($('#challengeDialog')); return toast(t('alreadyJoined')); }
    item.isJoined=true;
    item.memberIds=Array.from(new Set((item.memberIds || []).concat(['me'])));
    item.startDate=localDay();
    state.activities.unshift({id:'join-'+Date.now(),type:'join',challengeId:id,day:localDay()});
    persist();
    closeDialog($('#challengeDialog'));
    render();
    showPage('today');
    toast(t('joinedToast'));
  }
  function leaveChallenge(id) {
    const item=getChallenge(id);
    if (!item) return;
    item.isJoined=false;
    item.memberIds=(item.memberIds||[]).filter(function (memberId) { return memberId!=='me'; });
    persist();
    closeDialog($('#challengeDialog'));
    render();
    toast(t('challengeLeft'));
  }
  function endChallenge(id) {
    const item=getChallenge(id);
    if (!item) return;
    item.ended=true; item.isJoined=false;
    persist();
    closeDialog($('#challengeDialog'));
    render();
    toast(t('challengeEnded'));
  }
  function shareChallenge(id) {
    const item=getChallenge(id) || exploreTemplates.find(function (challenge) { return challenge.id===id; });
    const name=item?challengeText(item,'title'):'CheckInCrew';
    const url=location.origin+location.pathname+'#explore';
    const text=t('inviteText')+' '+name+'. '+t('demoInvite');
    if (navigator.share) {
      navigator.share({title:'CheckInCrew',text:text,url:url}).catch(function () {});
    } else if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text+' '+url).then(function () { toast(t('copied')); }).catch(function () { showInviteDialog(text,url); });
    } else showInviteDialog(text,url);
  }
  function showInviteDialog(text,url) {
    showQuick(t('inviteCrew'),'<p>' + escapeHtml(text) + '</p><p><strong>' + escapeHtml(url) + '</strong></p><p>' + t('demoInvite') + '</p>',
      '<button class="button button-secondary" type="button" data-action="close-quick">' + t('close') + '</button><button class="button button-primary" type="button" data-action="copy-invite">' + t('copyText') + '</button>');
    $('#quickDialogContent').dataset.copyText=text+' '+url;
  }
  function inviteCrew() {
    const text=t('inviteText')+' '+t('demoInvite');
    const url=location.origin+location.pathname+'#explore';
    if (navigator.share) navigator.share({title:'CheckInCrew',text:text,url:url}).catch(function(){});
    else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text+' '+url).then(function(){toast(t('copied'));}).catch(function(){showInviteDialog(text,url);});
    else showInviteDialog(text,url);
  }
  function openEditProfile() {
    const html='<span class="eyebrow">' + t('yourJourney') + '</span><h2 id="quickDialogTitle">' + t('editProfile') + '</h2><form id="profileEditForm">' +
      '<label class="form-field">' + t('displayName') + '<input id="editName" maxlength="32" value="' + escapeHtml(state.user.name) + '" required></label>' +
      '<label class="form-field">' + t('username') + '<input id="editHandle" maxlength="24" value="' + escapeHtml(state.user.handle) + '" required></label>' +
      '<label class="form-field">' + t('shortBio') + '<textarea id="editBio" maxlength="100" rows="3">' + escapeHtml(state.user.bio) + '</textarea></label>' +
      '<div class="dialog-actions"><button class="button button-secondary" type="button" data-action="close-quick">' + t('cancel') + '</button><button class="button button-primary" type="submit">' + t('saveChanges') + '</button></div></form>';
    $('#quickDialogContent').innerHTML=html;
    openDialog('quickDialog');
  }
  async function saveProfile(event) {
    event.preventDefault();
    const name=$('#editName').value.trim(), handle=$('#editHandle').value.trim(), bio=$('#editBio').value.trim();
    if (!name || !handle) return toast(t('profileFieldsRequired'),'warning');
    const normalizedHandle=handle.charAt(0)==='@'?handle.slice(1):handle;
    if(!/^[A-Za-z0-9._]{2,23}$/.test(normalizedHandle)) return toast(t('invalidUsername'),'warning');
    if(authUser&&supabaseClient){
      const {error}=await supabaseClient.from('profiles').update({
        display_name:name,username:normalizedHandle,bio:bio
      }).eq('id',authUser.id);
      if(error){
        console.error('Supabase profile update failed.',error);
        toast(error.code==='23505'?t('invalidUsername'):t('authGenericError'),'warning');
        return;
      }
    }
    state.user.name=name;
    state.user.handle='@'+normalizedHandle;
    state.user.bio=bio;
    try { localStorage.setItem(LEGACY_PROFILE_NAME,name); localStorage.setItem(LEGACY_PROFILE_HANDLE,state.user.handle); } catch(_){}
    persist(); closeDialog($('#quickDialog')); render(); toast(t('profileSaved'));
  }
  function openEditChallenge(id) {
    const challenge=getChallenge(id);
    if(!challenge || challenge.ownerId!=='me' || totalChecks(id)>0) return toast(t('challengeEditLocked'),'warning');
    const html='<span class="eyebrow">' + t('yourChallenges') + '</span><h2 id="quickDialogTitle">' + t('editChallenge') + '</h2><p class="dialog-lead">' + t('editChallengeCopy') + '</p><form id="editChallengeForm" data-id="' + escapeHtml(id) + '">' +
      '<label class="form-field">' + t('challengeName') + '<input id="editChallengeTitle" maxlength="48" value="' + escapeHtml(challenge.title) + '" required></label>' +
      '<label class="form-field">' + t('dailyAction') + '<textarea id="editChallengeGoal" maxlength="140" rows="3" required>' + escapeHtml(challenge.goal) + '</textarea></label>' +
      '<label class="form-field">' + t('shortDescription') + '<textarea id="editChallengeDescription" maxlength="180" rows="2">' + escapeHtml(challenge.description||'') + '</textarea></label>' +
      '<div class="form-two-col"><label class="form-field">' + t('category') + '<select id="editChallengeCategory">' + ['Activity','Learning','Wellness','Lifestyle','Creativity'].map(function(value){return '<option value="' + value + '" ' + (challenge.category===value?'selected':'') + '>' + categoryName(value) + '</option>';}).join('') + '</select></label>' +
      '<label class="form-field">' + t('duration') + '<select id="editChallengeDuration">' + [7,14,21,30].map(function(value){return '<option value="' + value + '" ' + (challenge.duration===value?'selected':'') + '>' + value + ' ' + t('days') + '</option>';}).join('') + '</select></label></div>' +
      '<p class="dialog-hint">' + t('challengeEditLockedAfterCheckin') + '</p><div class="dialog-actions"><button class="button button-secondary" type="button" data-action="close-quick">' + t('cancel') + '</button><button class="button button-primary" type="submit">' + t('saveChanges') + '</button></div></form>';
    $('#quickDialogContent').innerHTML=html;openDialog('quickDialog');
  }
  function saveChallengeEdit(event) {
    event.preventDefault();
    const id=event.target.dataset.id,challenge=getChallenge(id);
    if(!challenge || challenge.ownerId!=='me' || totalChecks(id)>0) return toast(t('challengeEditLocked'),'warning');
    const title=$('#editChallengeTitle').value.trim(),goal=$('#editChallengeGoal').value.trim();
    if(!title) return toast(t('nameRequired'),'warning');
    if(!goal) return toast(t('goalRequired'),'warning');
    challenge.title=title;challenge.goal=goal;
    challenge.description=$('#editChallengeDescription').value.trim();
    challenge.category=$('#editChallengeCategory').value;
    challenge.duration=Number($('#editChallengeDuration').value);
    persist();closeDialog($('#quickDialog'));render();openChallenge(id);toast(t('challengeUpdated'));
  }
  function reportChallenge(id) {
    showQuick(t('reportChallenge'),'<p>' + t('reportPrompt') + '</p><p class="dialog-hint">' + t('localOnlyReport') + '</p>',
      '<button class="button button-secondary" type="button" data-action="close-quick">' + t('cancel') + '</button><button class="button button-primary" type="button" data-action="confirm-report" data-id="' + id + '">' + t('sendReport') + '</button>');
  }
  function confirmReport(id) {
    state.reports.push({id:'report-'+Date.now(),challengeId:id,day:localDay()});
    persist(); closeDialog($('#quickDialog')); closeDialog($('#challengeDialog')); toast(t('reportSaved'));
  }
  function sendKudos(id) {
    if (!id || id==='me' || state.blockedUsers.includes(id)) return;
    if (hasCheeredToday(id)) return toast(t('cheerSentToday'));
    if (!state.kudos.includes(id)) state.kudos.push(id);
    const cheer={id:'cheer-'+Date.now(),type:'kudos',fromUserId:'me',toUserId:id,day:localDay(),createdAt:Date.now()};
    state.cheerHistory.unshift(cheer);
    state.cheerHistory=state.cheerHistory.filter(function (item) { return item.day>=shiftDay(localDay(),-365); });
    state.activities.unshift(cheer);
    state.activities=state.activities.slice(0,100);
    persist(); renderCrew(); if ($('#storyViewDialog').open) renderCurrentStory(); toast(t('kudosSent'));
  }
  function blockUser(id) {
    if (!id || id==='me') return;
    if (!state.blockedUsers.includes(id)) state.blockedUsers.push(id);
    state.kudos=state.kudos.filter(function (userId) { return userId!==id; });
    const removedStories=state.stories.filter(function (story) { return story.authorId===id; });
    state.stories=state.stories.filter(function (story) { return story.authorId!==id; });
    const retainedStoryIds=new Set(state.stories.map(function (story) { return story.id; }));
    state.storyViews=state.storyViews.filter(function (view) { return retainedStoryIds.has(view.storyId); });
    state.storyReactions=state.storyReactions.filter(function (reaction) { return retainedStoryIds.has(reaction.storyId) && reaction.userId!==id; });
    state.activities=state.activities.filter(function (item) {
      return item.toUserId!==id && item.fromUserId!==id && item.userId!==id && item.authorId!==id;
    });
    state.cheerHistory=state.cheerHistory.filter(function (item) { return item.toUserId!==id && item.fromUserId!==id; });
    removedStories.forEach(function (story) { deleteStoryPhoto(story.photoKey||story.id); });
    if (storyPlaybackList.some(function (story) { return story.authorId===id; })) closeDialog($('#storyViewDialog'));
    persist(); closeDialog($('#quickDialog')); render(); toast(t('userBlocked'));
  }
  function resetDemo() {
    const language=state.settings.language,theme=state.settings.theme,reduce=state.settings.reduceMotion;
    state=seedState(); state.stories=[]; state.storyViews=[]; state.storyReactions=[]; state.cheerHistory=[]; state.storyDemoSeeded=false; clearStoryMedia(); state.settings.language=language;state.settings.theme=theme;state.settings.reduceMotion=reduce;state.settings.onboardingSeen=true;
    persist();seedDemoStorySamples();closeDialog($('#quickDialog'));closeDialog($('#settingsDialog'));render();toast(t('demoReset'));
  }
  function openHelp() {
    const html='<span class="eyebrow">' + t('helpAndFeedback') + '</span><h2 id="quickDialogTitle">' + t('howCheckincrewWorks') + '</h2>' +
      '<div class="detail-section"><h3>01 · ' + t('chooseAChallenge') + '</h3><p>' + t('helpChooseCopy') + '</p></div>' +
      '<div class="detail-section"><h3>02 · ' + t('showUp') + '</h3><p>' + t('helpShowCopy') + '</p></div>' +
      '<div class="detail-section"><h3>03 · ' + t('keepEachOtherGoing') + '</h3><p>' + t('helpCrewCopy') + '</p></div>' +
      '<p class="dialog-hint">' + t('helpPreviewLimit') + '</p><div class="dialog-actions"><button class="button button-primary" type="button" data-action="close-quick">' + t('gotIt') + '</button></div>';
    $('#quickDialogContent').innerHTML=html;openDialog('quickDialog');
  }
  function installHelp() {
    const html='<span class="eyebrow">' + t('installApp') + '</span><h2 id="quickDialogTitle">' + t('putItOnHome') + '</h2>' +
      '<p class="dialog-lead">' + t('installIntro') + '</p><ol class="install-steps"><li>' + t('installStepOne') + '</li><li>' + t('installStepTwo') + '</li><li>' + t('installStepThree') + '</li></ol>' +
      '<div class="dialog-actions"><button class="button button-primary" type="button" data-action="close-quick">' + t('gotIt') + '</button></div>';
    $('#quickDialogContent').innerHTML=html;openDialog('quickDialog');
  }
  function showInstallPrompt() {
    if (installPrompt) {
      installPrompt.prompt();
      installPrompt.userChoice.finally(function () { installPrompt=null; });
    } else installHelp();
  }


  function supabaseConfig() {
    const config=window.CHECKINCREW_CONFIG || {};
    return {
      url:String(config.supabaseUrl || '').trim(),
      key:String(config.supabasePublishableKey || config.supabaseAnonKey || '').trim()
    };
  }
  function authRedirectUrl() {
    return window.location.origin + window.location.pathname;
  }
  function setAuthMessage(message,kind) {
    const node=$('#authMessage');
    if(!node)return;
    node.textContent=message || '';
    node.hidden=!message;
    node.className='auth-message'+(kind?' is-'+kind:'');
  }
  function setAuthMode(mode) {
    authMode=mode;
    setAuthMessage('');
    const password=$('#authPasswordInput');
    if(password)password.value='';
    renderAuthDialog();
  }
  function renderAuthDialog() {
    const configured=Boolean(supabaseClient);
    const config=supabaseConfig();
    const configNotice=$('#authConfigNotice');
    const configTitle=$('#authConfigTitle');
    const configCopy=$('#authConfigCopy');
    const formPanel=$('#authFormPanel');
    const accountPanel=$('#authAccountPanel');
    const tabs=$('#authModeTabs');
    const socialLogin=$('#authSocialLogin');
    if(configNotice)configNotice.hidden=configured;
    if(configTitle)configTitle.textContent=authSdkUnavailable?t('authSdkMissing'):t('authConfigTitle');
    if(configCopy)configCopy.textContent=authSdkUnavailable?t('authSdkMissing'):t('authConfigCopy');
    if(formPanel)formPanel.hidden=!configured||Boolean(authUser);
    if(accountPanel)accountPanel.hidden=!authUser;
    if(tabs)tabs.hidden=!configured||Boolean(authUser)||authMode==='recovery'||authMode==='update-password';
    if(socialLogin){
      socialLogin.hidden=!configured||Boolean(authUser)||authMode==='recovery'||authMode==='update-password';
      $$('#authSocialLogin [data-action^="auth-oauth-"]').forEach(function(button){button.disabled=authBusy;});
    }
    const nameField=$('#authNameField');
    const passwordField=$('#authPasswordField');
    const emailField=$('#authEmailField');
    const emailInput=$('#authEmailInput');
    const forgot=$('#authForgotButton');
    const back=$('#authBackButton');
    const title=$('#authDialogTitle');
    const lead=$('#authDialogLead');
    const passwordLabel=$('#authPasswordLabel');
    const submitLabel=$('#authSubmitLabel');
    const nameInput=$('#authDisplayName');
    const passwordInput=$('#authPasswordInput');
    if(nameField)nameField.hidden=authMode!=='signup';
    if(emailField)emailField.hidden=authMode==='update-password';
    if(emailInput)emailInput.required=authMode!=='update-password';
    if(passwordField)passwordField.hidden=authMode==='recovery';
    if(nameInput)nameInput.required=authMode==='signup';
    if(passwordInput){
      passwordInput.required=authMode!=='recovery';
      passwordInput.minLength=(authMode==='signup'||authMode==='update-password')?8:0;
      passwordInput.autocomplete=authMode==='signup'||authMode==='update-password'?'new-password':'current-password';
    }
    if(forgot)forgot.hidden=authMode!=='signin';
    if(back)back.hidden=authMode!=='recovery'&&authMode!=='update-password';
    if(title)title.textContent=authUser?t('account'):authMode==='signup'?t('authCreateTitle'):authMode==='recovery'?t('authForgot'):authMode==='update-password'?t('authNewPassword'):t('authWelcome');
    if(lead)lead.textContent=authUser?t('authSignedInAs')+' '+(authUser.email||''):authMode==='signup'?t('authCreateCopy'):authMode==='recovery'?t('authResetSent'):authMode==='update-password'?t('authNewPassword'):t('authWelcomeCopy');
    if(passwordLabel)passwordLabel.textContent=t(authMode==='update-password'?'authNewPassword':'authPassword');
    if(submitLabel)submitLabel.textContent=authMode==='signup'?t('authSubmitSignUp'):authMode==='recovery'?t('authSendReset'):authMode==='update-password'?t('authNewPassword'):t('authSubmitSignIn');
    if(configured&&configNotice)configNotice.hidden=true;
    const signInTab=$('[data-action="auth-mode-signin"]');
    const signUpTab=$('[data-action="auth-mode-signup"]');
    if(signInTab){signInTab.classList.toggle('is-active',authMode==='signin');signInTab.setAttribute('aria-pressed',String(authMode==='signin'));}
    if(signUpTab){signUpTab.classList.toggle('is-active',authMode==='signup');signUpTab.setAttribute('aria-pressed',String(authMode==='signup'));}
    const accountName=$('#authAccountName');
    const accountEmail=$('#authAccountEmail');
    const accountAvatar=$('#authAccountAvatar');
    if(accountName)accountName.textContent=state.user.name||t('account');
    if(accountEmail)accountEmail.textContent=authUser&&authUser.email?authUser.email:'';
    if(accountAvatar)accountAvatar.textContent=initials(state.user.name);
  }
  function renderAuthUi() {
    const button=$('#accountButton');
    const label=$('#accountButtonLabel');
    const avatar=$('#headerAvatar');
    const stateLabel=$('#authConnectionLabel');
    const config=supabaseConfig();
    const ready=Boolean(supabaseClient);
    if(button){
      button.classList.toggle('is-connected',Boolean(authUser));
      button.setAttribute('aria-label',authUser?t('account'):t('signIn'));
      button.title=authUser?t('account'):t('signIn');
    }
    if(label)label.textContent=authUser?t('account'):t('signIn');
    if(avatar)avatar.textContent=authUser?initials(state.user.name):'CC';
    if(stateLabel)stateLabel.textContent=authUser?t('accountConnected'):t('preview');
    const profileStatus=$('#profileStatusLabel');
    if(profileStatus)profileStatus.textContent=authUser?t('accountConnected'):t('previewProfile');
    const localNotice=$('#profileLocalDataNotice');
    if(localNotice)localNotice.textContent=authUser?t('authLocalDataNote'):t('previewOnlyNote');
    const notice=$('#authConfigNotice');
    if(notice&&!ready){
      const title=$('#authConfigTitle');
      const copy=$('#authConfigCopy');
      if(title)title.textContent=authSdkUnavailable?t('authSdkMissing'):t('authConfigTitle');
      if(copy)copy.textContent=authSdkUnavailable?t('authSdkMissing'):t('authConfigCopy');
      notice.hidden=false;
    }
    renderAuthDialog();
    return Boolean(config.url&&config.key);
  }
  function openAccountMenu() {
    authMode='signin';
    setAuthMessage('');
    renderAuthUi();
    openDialog('authDialog');
  }
  async function signInWithProvider(provider) {
    if(!supabaseClient){
      setAuthMessage(t(authSdkUnavailable?'authSdkMissing':'authConfigCopy'),'error');
      return;
    }
    if(authBusy)return;
    const buttons=$$('#authSocialLogin [data-action^="auth-oauth-"]');
    authBusy=true;
    buttons.forEach(function(button){button.disabled=true;});
    setAuthMessage('');
    try{
      const {error}=await supabaseClient.auth.signInWithOAuth({
        provider:provider,
        options:{redirectTo:authRedirectUrl()}
      });
      if(error)throw error;
    }catch(error){
      console.error('Supabase OAuth sign-in failed.',provider,error);
      const detail=error&&error.message?error.message:t('authGenericError');
      const providerDisabled=/unsupported provider|provider.{0,30}(not enabled|disabled)/i.test(detail);
      setAuthMessage(providerDisabled?t('authProviderNotConfigured'):detail,'error');
    }finally{
      authBusy=false;
      buttons.forEach(function(button){button.disabled=false;});
    }
  }

  async function loadProfileFromSupabase(user) {
    if(!supabaseClient||!user)return;
    const requestId=++authProfileRequest;
    let {data,error}=await supabaseClient.from('profiles')
      .select('id,display_name,username,bio,avatar_url,timezone')
      .eq('id',user.id)
      .maybeSingle();
    if(requestId!==authProfileRequest||!authUser||authUser.id!==user.id)return;
    if(error){
      console.error('Could not load Supabase profile.',error);
      toast(t('authProfileError'),'warning');
      return;
    }
    if(!data){
      const metadata=user.user_metadata||{};
      const displayName=String(metadata.display_name||user.email||'Crew member').split('@')[0].trim().slice(0,32)||'Crew member';
      const username='member_'+String(user.id).replace(/-/g,'').slice(-16);
      const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
      const created=await supabaseClient.from('profiles')
        .insert({id:user.id,display_name:displayName,username:username,bio:'',timezone:timezone})
        .select('id,display_name,username,bio,avatar_url,timezone')
        .single();
      if(requestId!==authProfileRequest||!authUser||authUser.id!==user.id)return;
      if(created.error){
        console.error('Could not provision missing Supabase profile.',created.error);
        toast(t('authProfileError'),'warning');
        return;
      }
      data=created.data;
    }
    if(!previewUserSnapshot)previewUserSnapshot=Object.assign({},state.user);
    state.user.id=data.id;
    state.user.name=data.display_name;
    state.user.handle='@'+data.username;
    state.user.bio=data.bio||'';
    state.user.timezone=data.timezone||state.user.timezone;
    try{
      localStorage.setItem(LEGACY_PROFILE_NAME,state.user.name);
      localStorage.setItem(LEGACY_PROFILE_HANDLE,state.user.handle);
    }catch(_){}
    persist();
    render();
  }
  function initSupabaseAuth() {
    const config=supabaseConfig();
    if(!config.url||!config.key){
      renderAuthUi();
      return;
    }
    if(!window.supabase||typeof window.supabase.createClient!=='function'){
      authSdkUnavailable=true;
      renderAuthUi();
      return;
    }
    try{
      supabaseClient=window.supabase.createClient(config.url,config.key,{
        auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}
      });
      const listener=supabaseClient.auth.onAuthStateChange(function(event,session){
        authSession=session||null;
        authUser=session&&session.user?session.user:null;
        if(event==='PASSWORD_RECOVERY'){
          authMode='update-password';
          window.setTimeout(function(){
            renderAuthUi();
            openDialog('authDialog');
          },0);
        }else{
          renderAuthUi();
        }
        if(authUser && ['INITIAL_SESSION','SIGNED_IN','USER_UPDATED'].includes(event)){
          const user=authUser;
          window.setTimeout(function(){loadProfileFromSupabase(user);startStoryRealtime();},0);
        }else if(event==='SIGNED_OUT'){
          authProfileRequest++;
          clearRemoteStoryState();
        }
      });
      authSubscription=listener&&listener.data?listener.data.subscription:null;
      renderAuthUi();
    }catch(error){
      console.error('Supabase client initialization failed.',error);
      supabaseClient=null;
      authSdkUnavailable=true;
      renderAuthUi();
    }
  }
  async function submitAuthForm(event) {
    event.preventDefault();
    if(!supabaseClient){
      setAuthMessage(t(authSdkUnavailable?'authSdkMissing':'authConfigCopy'),'error');
      return;
    }
    if(authBusy)return;
    const form=$('#authForm');
    if(form&&!form.reportValidity())return;
    const email=$('#authEmailInput').value.trim().toLowerCase();
    const password=$('#authPasswordInput').value;
    const displayName=$('#authDisplayName').value.trim();
    const button=$('#authForm button[type="submit"]');
    authBusy=true;
    if(button){button.disabled=true;button.classList.add('is-loading');}
    try{
      if(authMode==='signin'){
        const {error}=await supabaseClient.auth.signInWithPassword({email:email,password:password});
        if(error)throw error;
        setAuthMessage(t('authSignedIn'),'success');
      }else if(authMode==='signup'){
        const timezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
        const {data,error}=await supabaseClient.auth.signUp({
          email:email,
          password:password,
          options:{
            data:{display_name:displayName,timezone:timezone},
            emailRedirectTo:authRedirectUrl()
          }
        });
        if(error)throw error;
        if(data&&data.session){
          setAuthMessage(t('authSignedIn'),'success');
        }else{
          authMode='signin';
          renderAuthDialog();
          setAuthMessage(t('authCheckEmail'),'success');
        }
      }else if(authMode==='recovery'){
        const {error}=await supabaseClient.auth.resetPasswordForEmail(email,{redirectTo:authRedirectUrl()});
        if(error)throw error;
        setAuthMessage(t('authResetSent'),'success');
      }else if(authMode==='update-password'){
        const {error}=await supabaseClient.auth.updateUser({password:password});
        if(error)throw error;
        authMode='signin';
        renderAuthDialog();
        toast(t('authPasswordUpdated'));
      }
    }catch(error){
      console.error('Supabase Auth request failed.',error);
      setAuthMessage(error&&error.message?error.message:t('authGenericError'),'error');
    }finally{
      authBusy=false;
      if(button){button.disabled=false;button.classList.remove('is-loading');}
    }
  }
  async function signOutFromAccount() {
    if(!supabaseClient||!authUser)return;
    const {error}=await supabaseClient.auth.signOut({scope:'local'});
    if(error){
      console.error('Supabase sign-out failed.',error);
      setAuthMessage(error.message||t('authGenericError'),'error');
      return;
    }
    authUser=null;
    authSession=null;
    authProfileRequest++;
    if(previewUserSnapshot){
      state.user=Object.assign({},previewUserSnapshot);
      previewUserSnapshot=null;
    }
    persist();
    closeDialog($('#authDialog'));
    render();
    toast(t('authSignedOut'));
  }

  function startFocusGame() {
    clearInterval(timerInterval);
    timerRunning=false;timerInitialSeconds=25*60;timerSeconds=timerInitialSeconds;
    $$('.timer-presets button').forEach(function (button) { button.classList.toggle('selected',button.dataset.minutes==='25'); });
    updateTimerFace();
    setText('#timerStatus',t('readyWhenYouAre'));
    setText('#timerStartButton',t('startFocus'));
    openDialog('timerDialog');
  }
  function updateTimerFace() {
    const minutes=Math.floor(timerSeconds/60),seconds=timerSeconds%60;
    setText('#timerFace',String(minutes).padStart(2,'0')+':'+String(seconds).padStart(2,'0'));
  }
  function stopTimer() { if(timerInterval) clearInterval(timerInterval);timerInterval=null;timerRunning=false; }
  function runTimer() {
    if(timerRunning){stopTimer();setText('#timerStartButton',t('resume'));setText('#timerStatus',t('focusPaused'));return;}
    if(timerSeconds<=0) timerSeconds=timerInitialSeconds;
    timerRunning=true;setText('#timerStartButton',t('pause'));setText('#timerStatus',t('focusStarted'));
    timerInterval=setInterval(function(){
      timerSeconds=Math.max(0,timerSeconds-1);updateTimerFace();
      if(timerSeconds===0){stopTimer();setText('#timerStartButton',t('startAgain'));setText('#timerStatus',t('focusFinished'));toast(t('focusFinished'));}
    },1000);
  }
  function startMemoryGame() {
    const symbols=['📚','🌿','⚡','🎯','💧','🏆'];
    const deck=symbols.concat(symbols).sort(function(){return Math.random()-.5;});
    memoryState={deck:deck,opened:[],matched:[],moves:0,locked:false};
    renderMemoryGame();
    openDialog('gameDialog');
  }
  function renderMemoryGame() {
    const won=memoryState.matched.length===memoryState.deck.length;
    $('#gameDialogContent').innerHTML='<span class="eyebrow">' + t('playTogether') + '</span><h2 id="gameDialogTitle">' + t('memoryMatch') + '</h2><p class="dialog-lead">' + t('memoryGameIntro') + '</p>' +
      '<div class="detail-stats"><div class="detail-stat"><strong>' + (memoryState.matched.length/2) + ' / 6</strong><small>' + t('pairsFound') + '</small></div><div class="detail-stat"><strong>' + memoryState.moves + '</strong><small>' + t('moves') + '</small></div></div>' +
      '<div class="memory-grid">' + memoryState.deck.map(function(symbol,index){
        const matched=memoryState.matched.includes(index),open=memoryState.opened.includes(index)||matched;
        return '<button class="memory-tile ' + (matched?'matched':'') + ' ' + (open?'revealed':'') + '" type="button" data-memory-index="' + index + '" aria-label="' + (open?symbol:t('hiddenCard')) + '" ' + (matched||open?'disabled':'') + '>' + (open?symbol:'CC') + '</button>';
      }).join('') + '</div>' +
      (won?'<p class="dialog-lead">' + t('memoryFinished') + '</p>':'<p class="dialog-hint">' + t('memoryHint') + '</p>') +
      '<div class="dialog-actions"><button class="button button-secondary" type="button" data-action="close-game">' + t('close') + '</button><button class="button button-primary" type="button" data-action="restart-memory">' + t('playAgain') + '</button></div>';
  }
  function selectMemoryTile(index) {
    if(!memoryState||memoryState.locked||memoryState.opened.includes(index)||memoryState.matched.includes(index))return;
    memoryState.opened.push(index);
    if(memoryState.opened.length===2){
      memoryState.moves++;
      const a=memoryState.opened[0],b=memoryState.opened[1];
      if(memoryState.deck[a]===memoryState.deck[b]){
        memoryState.matched.push(a,b);memoryState.opened=[];
        renderMemoryGame();
      }else{
        memoryState.locked=true;renderMemoryGame();
        setTimeout(function(){memoryState.opened=[];memoryState.locked=false;renderMemoryGame();},700);
      }
    }else renderMemoryGame();
  }

  function handleAction(button) {
    const action=button.dataset.action,id=button.dataset.id;
    switch(action){
      case 'details':openChallenge(id);break;
      case 'edit-challenge':openEditChallenge(id);break;
      case 'checkin':openCheckin(id);break;
      case 'join':joinChallenge(id);break;
      case 'leave':showQuick(t('leaveChallenge'),'<p>'+t('leaveConfirm')+'</p>','<button class="button button-secondary" type="button" data-action="close-quick">'+t('cancel')+'</button><button class="button button-primary" type="button" data-action="confirm-leave" data-id="'+id+'">'+t('leaveChallenge')+'</button>');break;
      case 'confirm-leave':leaveChallenge(id);closeDialog($('#quickDialog'));break;
      case 'end':showQuick(t('endChallenge'),'<p>'+t('endConfirm')+'</p>','<button class="button button-secondary" type="button" data-action="close-quick">'+t('cancel')+'</button><button class="button button-primary" type="button" data-action="confirm-end" data-id="'+id+'">'+t('endChallenge')+'</button>');break;
      case 'confirm-end':endChallenge(id);closeDialog($('#quickDialog'));break;
      case 'share':shareChallenge(id);break;
      case 'report':reportChallenge(id);break;
      case 'confirm-report':confirmReport(id);break;
      case 'invite':inviteCrew();break;
      case 'edit-profile':openEditProfile();break;
      case 'auth-mode-signin':setAuthMode('signin');break;
      case 'auth-mode-signup':setAuthMode('signup');break;
      case 'auth-forgot':setAuthMode('recovery');break;
      case 'auth-back':setAuthMode('signin');break;
      case 'auth-oauth-google':signInWithProvider('google');break;
      case 'auth-oauth-facebook':signInWithProvider('facebook');break;
      case 'auth-oauth-apple':signInWithProvider('apple');break;
      case 'auth-signout':signOutFromAccount();break;
      case 'kudos':sendKudos(id);break;
      case 'new-story':openStoryCreator();break;
      case 'story-camera':$('#storyPhotoInput').click();break;
      case 'story-library':$('#storyLibraryInput').click();break;
      case 'view-story':openStoryForUser(id);break;
      case 'story-next':nextStory();break;
      case 'story-prev':previousStory();break;
      case 'story-cheer':sendStoryCheer();break;
      case 'story-react':toggleStoryReaction(button.dataset.reaction);break;
      case 'share-checkin-story':closeDialog($('#quickDialog'));openStoryCreator(id);break;
      case 'delete-story':confirmDeleteStory(id);break;
      case 'confirm-delete-story':deleteStory(id);break;
      case 'block':showQuick(t('blockUser'),'<p>' + t('blockConfirm') + '</p>','<button class="button button-secondary" type="button" data-action="close-quick">' + t('cancel') + '</button><button class="button button-primary" type="button" data-action="confirm-block" data-id="' + id + '">' + t('blockUser') + '</button>');break;
      case 'confirm-block':blockUser(id);break;
      case 'celebrate-crew':closeDialog($('#quickDialog'));showPage('crew');break;
      case 'help':openHelp();break;
      case 'install-help':closeDialog($('#settingsDialog'));showInstallPrompt();break;
      case 'reset-demo':showQuick(t('resetPreview'),'<p>'+t('resetConfirm')+'</p>','<button class="button button-secondary" type="button" data-action="close-quick">'+t('cancel')+'</button><button class="button button-primary" type="button" data-action="confirm-reset">'+t('resetPreview')+'</button>');break;
      case 'confirm-reset':resetDemo();break;
      case 'close-quick':closeDialog($('#quickDialog'));break;
      case 'copy-invite':{
        const text=$('#quickDialogContent').dataset.copyText||'';
        if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(function(){closeDialog($('#quickDialog'));toast(t('copied'));});
        else toast(t('copyManually'));
        break;
      }
      case 'close-game':closeDialog($('#gameDialog'));break;
      case 'restart-memory':startMemoryGame();break;
    }
  }

  function bindEvents() {
    // Handle Story avatar taps at the rail itself. This keeps iOS Safari
    // activation independent from the document-wide delegated action handler.
    const storiesRail=$('#storiesRail');
    if (storiesRail) {
      storiesRail.addEventListener('click',function(event){
        const bubble=event.target.closest('.story-bubble[data-action="view-story"]');
        if (!bubble || !storiesRail.contains(bubble)) return;
        event.preventDefault();
        event.stopPropagation();
        const authorId=bubble.dataset.id;
        if (!authorId) {
          toast(state.settings.language==='uk'?'Не вдалося визначити автора історії.':'Could not identify this Story author.','warning');
          return;
        }
        try {
          openStoryForUser(authorId);
        } catch (error) {
          console.error('Could not open CheckInCrew Story.',error);
          toast(state.settings.language==='uk'?'Не вдалося відкрити історію. Спробуй ще раз.':'Could not open this Story. Please try again.','warning');
        }
      });
    }
    document.addEventListener('submit',function(event){
      if(event.target && event.target.id==='profileEditForm') saveProfile(event);
      if(event.target && event.target.id==='editChallengeForm') saveChallengeEdit(event);
      if(event.target && event.target.id==='authForm') submitAuthForm(event);
    });
    document.addEventListener('click',function(event){
      const themeChoice=event.target.closest('[data-theme-choice]');
      if(themeChoice){state.settings.theme=themeChoice.dataset.themeChoice;persist();applyPreferences();toast(t('savedOnDevice'));return;}
      const nav=event.target.closest('[data-page]');
      if(nav){event.preventDefault();showPage(nav.dataset.page);return;}
      const action=event.target.closest('[data-action]');
      if(action){event.preventDefault();handleAction(action);return;}
      const close=event.target.closest('[data-close-dialog]');
      if(close){closeDialog(close.closest('dialog'));return;}
      const game=event.target.closest('[data-game]');
      if(game){if(game.dataset.game==='focus')startFocusGame();else startMemoryGame();return;}
      const memory=event.target.closest('[data-memory-index]');
      if(memory){selectMemoryTile(Number(memory.dataset.memoryIndex));return;}
    });
    $('#notificationsButton').addEventListener('click',function(){state.settings.notificationsRead=true;persist();$('#notificationDot').hidden=true;openDialog('notificationsDialog');});
    $('#accountButton').addEventListener('click',openAccountMenu);
    $('#sidebarProfileButton').addEventListener('click',function(){showPage('profile');});
    $('#settingsButton')?.addEventListener('click',function(){openDialog('settingsDialog');});
    $('#checkinForm').addEventListener('submit',saveCheckin);

    const handleStoryPhotoSelection=function () {
      const file=this.files&&this.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) { this.value=''; return toast(t('storyImageOnly'),'warning'); }
      if (file.size>STORY_MAX_UPLOAD_BYTES) { this.value=''; return toast(t('storyFileTooLarge'),'warning'); }
      if (storyDraftPreviewUrl) URL.revokeObjectURL(storyDraftPreviewUrl);
      storyDraftPreviewUrl=URL.createObjectURL(file);
      selectedStoryFile=file;
      if (this.id==='storyPhotoInput') $('#storyLibraryInput').value='';
      else $('#storyPhotoInput').value='';
      $('#storyUploadLabel').textContent=file.name;
      const preview=$('#storyPhotoPreview');
      preview.src=storyDraftPreviewUrl;
      preview.hidden=false;
      $('#publishStoryButton').disabled=false;
    };
    $('#storyPhotoInput').addEventListener('change',handleStoryPhotoSelection);
    $('#storyLibraryInput').addEventListener('change',handleStoryPhotoSelection);
    $('#storyForm').addEventListener('submit',async function (event) {
      event.preventDefault();
      const file=selectedStoryFile;
      if (!file) return toast(t('storyPhotoRequired'),'warning');
      const selectedChallengeId=$('#storyChallengeInput').value;
      if (authUser && !selectedChallengeId) return toast(state.settings.language==='uk'?'Обери приватний челендж для цієї історії.':'Choose a private challenge for this Story.','warning');
      const selectedChallengeId=$('#storyChallengeInput').value;
      if (authUser && !selectedChallengeId) return toast(state.settings.language==='uk'?'Обери приватний челендж для цієї історії.':'Choose a private challenge for this Story.','warning');
      const todayPosts=state.stories.filter(function (story) { return story.authorId==='me' && Number(story.createdAt)>Date.now()-24*60*60*1000; }).length;
      if (!authUser && todayPosts>=STORY_MAX_DAILY_POSTS) return toast(t('storyLimit'),'warning');
      const button=$('#publishStoryButton');
      button.disabled=true;
      button.classList.add('is-loading');
      try {
        const blob=await compressStoryImage(file);
        if (authUser && supabaseClient) {
          if (blob.size>5*1024*1024) throw new Error('Compressed photo exceeds the 5 MB Story upload limit');
          const id=crypto.randomUUID();
          const storagePath=authUser.id+'/'+id+'.jpg';
          const {error:uploadError}=await supabaseClient.storage.from('crew-stories').upload(storagePath,blob,{contentType:'image/jpeg',cacheControl:'300',upsert:false});
          if (uploadError) throw uploadError;
          const {error:insertError}=await supabaseClient.from('stories').insert({
            id:id,author_id:authUser.id,challenge_id:selectedChallengeId,storage_path:storagePath,caption:$('#storyCaptionInput').value.trim()
          });
          if (insertError) {
            await supabaseClient.storage.from('crew-stories').remove([storagePath]);
            throw insertError;
          }
          await loadRemoteStories();
        } else {
          const id='story-'+(window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(36).slice(2));
          await saveStoryPhoto(id,blob);
          state.stories.push({id:id,authorId:'me',photoKey:id,caption:$('#storyCaptionInput').value.trim(),challengeId:$('#storyChallengeInput').value||null,createdAt:Date.now()});
          state.stories=state.stories.slice(-100);
          persist();
        }
        if (storyDraftPreviewUrl) { URL.revokeObjectURL(storyDraftPreviewUrl); storyDraftPreviewUrl=null; }
        selectedStoryFile=null;
        closeDialog($('#storyCreateDialog'));
        render();
        showPage('today');
        toast(t('storyShared'));
      } catch (error) {
        console.error('Story publishing failed.',error);
        button.disabled=false;
        const detail=error&&error.message?error.message:'';
        toast(detail.toLowerCase().includes('size')?t('storyFileTooLarge'):detail.toLowerCase().includes('decode')?t('storyImageOnly'):detail.includes('active private challenge')?'Join an active private challenge before sharing a Story.':detail.includes('choose a private challenge')?'Choose a private challenge before sharing a Story.':detail||t('storyStorageError'),'warning');
      } finally {
        button.classList.remove('is-loading');
      }
    });
    $('#createForm').addEventListener('submit',function(event){
      event.preventDefault();
      const title=$('#challengeNameInput').value.trim(),goal=$('#challengeGoalInput').value.trim();
      if(!title)return toast(t('nameRequired'),'warning');
      if(!goal)return toast(t('goalRequired'),'warning');
      const category=$('#challengeCategoryInput').value,duration=Number($('#challengeDurationInput').value);
      const item={id:'challenge-'+Date.now(),title:title,category:category,goal:goal,description:$('#challengeDescriptionInput').value.trim(),duration:duration,startDate:localDay(),ownerId:'me',isJoined:true,memberIds:['me'],groupCheckins:0,popularity:0};
      state.challenges.unshift(item);state.activities.unshift({id:'created-'+Date.now(),type:'created',challengeId:item.id,day:localDay()});
      persist();$('#createForm').reset();$('#challengeDurationInput').value='14';render();showPage('today');toast(t('challengeCreated'));openChallenge(item.id);
    });
    ['#challengeNameInput','#challengeGoalInput','#challengeCategoryInput','#challengeDurationInput'].forEach(function(selector){
      $(selector).addEventListener('input',renderCreatePreview);$(selector).addEventListener('change',renderCreatePreview);
    });
    $('#exploreSearch').addEventListener('input',renderExplore);
    $('#exploreSort').addEventListener('change',renderExplore);
    $('#categoryFilters').addEventListener('click',function(event){
      const button=event.target.closest('[data-filter]');if(!button)return;
      currentFilter=button.dataset.filter;
      $$('#categoryFilters [data-filter]').forEach(function(item){const active=item===button;item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
      renderExplore();
    });
    $('#clearExploreFilters').addEventListener('click',function(){
      currentFilter='All';$('#exploreSearch').value='';
      $$('#categoryFilters [data-filter]').forEach(function(item){const active=item.dataset.filter==='All';item.classList.toggle('active',active);item.setAttribute('aria-pressed',String(active));});
      renderExplore();
    });
    $('#themeSelect').addEventListener('change',function(){state.settings.theme=this.value;persist();applyPreferences();});
    $('#languageSelect').addEventListener('change',function(){
      state.settings.language=this.value==='uk'?'uk':'en';
      try{localStorage.setItem(LEGACY_LANGUAGE,state.settings.language);}catch(_){}
      persist();render();toast(state.settings.language==='uk'?'Мову змінено':'Language updated');
    });
    $('#reduceMotionToggle').addEventListener('change',function(){state.settings.reduceMotion=this.checked;persist();applyPreferences();});
    $$('[data-pref]').forEach(function(input){input.addEventListener('change',function(){state.settings.preferences[input.dataset.pref]=input.checked;persist();});});
    $('#visibilitySelect').addEventListener('change',function(){state.settings.visibility=this.value;persist();toast(t('savedOnDevice'));});
    $('#weeklyGoalSelect').addEventListener('change',function(){
      state.settings.weeklyGoal=Math.min(7,Math.max(3,Number(this.value)||4));
      persist();renderWeeklyMission();
      toast(state.settings.language==='uk'?'Тижневу ціль оновлено':'Weekly goal updated');
    });
    $('#timerStartButton').addEventListener('click',runTimer);
    $('#timerResetButton').addEventListener('click',function(){stopTimer();timerSeconds=timerInitialSeconds;updateTimerFace();setText('#timerStartButton',t('startFocus'));setText('#timerStatus',t('readyWhenYouAre'));});
    $$('.timer-presets button').forEach(function(button){
      button.addEventListener('click',function(){
        stopTimer();timerInitialSeconds=Number(button.dataset.minutes)*60;timerSeconds=timerInitialSeconds;
        $$('.timer-presets button').forEach(function(b){b.classList.toggle('selected',b===button);});
        updateTimerFace();setText('#timerStartButton',t('startFocus'));setText('#timerStatus',t('readyWhenYouAre'));
      });
    });
    $('#startPreviewButton').addEventListener('click',function(){state.settings.onboardingSeen=true;persist();closeDialog($('#welcomeDialog'));});
    $('#exploreSearch').addEventListener('keydown',function(event){if(event.key==='Escape')this.value='';renderExplore();});
    window.addEventListener('hashchange',function(){showPage(location.hash.replace('#','')||'today',false);});
    window.addEventListener('beforeinstallprompt',function(event){event.preventDefault();installPrompt=event;});
    window.addEventListener('appinstalled',function(){installPrompt=null;toast(t('installed'));});
    window.addEventListener('online',function(){toast(t('backOnline'));});
    window.addEventListener('offline',function(){toast(t('offlineMode'),'warning');});
    document.addEventListener('visibilitychange',function(){if(document.hidden)stopStoryPlayback();else if($('#storyViewDialog').open)renderCurrentStory();});
    document.addEventListener('keydown',function(event){
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();showPage('explore');$('#exploreSearch').focus();}
      if ($('#storyViewDialog').open && event.key==='ArrowRight') { event.preventDefault(); nextStory(); }
      if ($('#storyViewDialog').open && event.key==='ArrowLeft') { event.preventDefault(); previousStory(); }
      if(event.key==='/'&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){event.preventDefault();showPage('explore');$('#exploreSearch').focus();}
    });
    $$('dialog').forEach(function(dialog){
      dialog.addEventListener('click',function(event){if(event.target===dialog)closeDialog(dialog);});
      dialog.addEventListener('close',function(){
        if(dialog.id==='timerDialog')stopTimer();
        if(dialog.id==='storyViewDialog'){stopStoryPlayback();storyPlaybackList=[];currentStoryIndex=0;}
      });
    });
  }

  function initServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load',function(){
        navigator.serviceWorker.register('/sw.js').catch(function(error){console.warn('PWA offline support is unavailable in this browser.',error);});
      });
    }
  }
  function init() {
    // Bind navigation and actions first: a rendering error must never leave the app inert.
    bindEvents();
    try {
      render();
      initSupabaseAuth();
      migrateLegacyStoryPhotos().then(function(){renderStoryRail();}).catch(function(){});
      showPage(location.hash.replace('#','') || 'today',false);
      if(!state.settings.onboardingSeen) window.setTimeout(function(){openDialog('welcomeDialog');},450);
    } catch (error) {
      console.error('CheckInCrew could not finish rendering. Navigation remains available.',error);
      const region=$('#toastRegion');
      if(region) {
        const notice=document.createElement('div');
        notice.className='toast';
        notice.setAttribute('role','alert');
        notice.textContent=state.settings.language==='uk'
          ? 'Не вдалося завантажити частину даних. Перейди в інший розділ або онови сторінку.'
          : 'Some content could not load. You can still navigate or refresh the page.';
        region.appendChild(notice);
        window.setTimeout(function(){notice.remove();},6500);
      }
      showPage(location.hash.replace('#','') || 'today',false);
    }
    initServiceWorker();
  }

  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();