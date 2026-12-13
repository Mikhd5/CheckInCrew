import { useMemo, useState } from 'react';
import { ImageBackground, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Eyebrow } from '../../src/components/Screen';
import { t, type Language } from '../../src/design/i18n';
import { getTheme } from '../../src/design/tokens';
import { usePreferences } from '../../src/state/PreferencesProvider';

type Idea = {
  id: string;
  category: 'Activity' | 'Learning' | 'Wellness' | 'Lifestyle' | 'Creativity';
  title: Record<Language, string>;
  action: Record<Language, string>;
  description: Record<Language, string>;
  photo: string;
  duration: number;
};

const ideas: Idea[] = [
  {
    id: 'read-pages', category: 'Learning', duration: 7,
    title: { en: 'Read 10 pages', uk: 'Прочитай 10 сторінок', sv: 'Läs 10 sidor', es: 'Lee 10 páginas', de: 'Lies 10 Seiten' },
    action: { en: 'Read at least 10 pages from a book or article.', uk: 'Щодня читай щонайменше 10 сторінок книги або статті.', sv: 'Läs minst 10 sidor i en bok eller artikel.', es: 'Lee al menos 10 páginas de un libro o artículo.', de: 'Lies täglich mindestens 10 Seiten in einem Buch oder Artikel.' },
    description: { en: 'Make room for a few pages each day.', uk: 'Знайди трохи часу для читання щодня.', sv: 'Ge läsningen lite plats varje dag.', es: 'Haz un pequeño espacio para leer cada día.', de: 'Nimm dir jeden Tag etwas Zeit zum Lesen.' },
    photo: 'https://images.pexels.com/photos/6550479/pexels-photo-6550479.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
  },
  {
    id: 'move-20', category: 'Activity', duration: 14,
    title: { en: 'Move for 20 minutes', uk: 'Рухайся 20 хвилин', sv: 'Rör dig i 20 minuter', es: 'Muévete 20 minutos', de: 'Bewege dich 20 Minuten' },
    action: { en: 'Walk, cycle, stretch, or do any activity for 20 minutes.', uk: 'Гуляй, катайся на велосипеді, роби розтяжку або будь-яку активність 20 хвилин.', sv: 'Promenera, cykla, stretcha eller rör dig i 20 minuter.', es: 'Camina, monta en bici, estira o haz actividad durante 20 minutos.', de: 'Gehe, fahre Rad, dehne dich oder bewege dich 20 Minuten.' },
    description: { en: 'Fresh air counts as progress.', uk: 'Свіже повітря — це теж прогрес.', sv: 'Frisk luft räknas också.', es: 'El aire fresco también cuenta.', de: 'Frische Luft ist auch Fortschritt.' },
    photo: 'https://images.pexels.com/photos/4804023/pexels-photo-4804023.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
  },
  {
    id: 'water-six', category: 'Wellness', duration: 21,
    title: { en: 'Drink 6 glasses of water', uk: 'Випий 6 склянок води', sv: 'Drick 6 glas vatten', es: 'Bebe 6 vasos de agua', de: 'Trinke 6 Gläser Wasser' },
    action: { en: 'Drink six glasses of water throughout the day.', uk: 'Рівномірно випий шість склянок води протягом дня.', sv: 'Drick sex glas vatten utspritt över dagen.', es: 'Bebe seis vasos de agua a lo largo del día.', de: 'Trinke über den Tag verteilt sechs Gläser Wasser.' },
    description: { en: 'One glass at a time.', uk: 'Одна склянка за раз.', sv: 'Ett glas i taget.', es: 'Un vaso a la vez.', de: 'Ein Glas nach dem anderen.' },
    photo: 'https://images.pexels.com/photos/33743597/pexels-photo-33743597.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
  },
  {
    id: 'five-words', category: 'Learning', duration: 14,
    title: { en: 'Learn 5 new words', uk: 'Вивчи 5 нових слів', sv: 'Lär dig 5 nya ord', es: 'Aprende 5 palabras nuevas', de: 'Lerne 5 neue Wörter' },
    action: { en: 'Learn and review five useful new words.', uk: 'Вивчи та повтори п’ять нових корисних слів.', sv: 'Lär dig och repetera fem nya användbara ord.', es: 'Aprende y repasa cinco palabras nuevas y útiles.', de: 'Lerne und wiederhole fünf neue nützliche Wörter.' },
    description: { en: 'Small steps build a new language.', uk: 'Маленькі кроки будують нову мову.', sv: 'Små steg bygger ett nytt språk.', es: 'Los pequeños pasos construyen un idioma.', de: 'Kleine Schritte bauen eine neue Sprache auf.' },
    photo: 'https://images.pexels.com/photos/14814060/pexels-photo-14814060.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
  },
  {
    id: 'make-something', category: 'Creativity', duration: 7,
    title: { en: 'Create for 15 minutes', uk: 'Твори 15 хвилин', sv: 'Skapa i 15 minuter', es: 'Crea durante 15 minutos', de: 'Kreiere 15 Minuten lang' },
    action: { en: 'Draw, write, cook, build, or make something for 15 minutes.', uk: 'Малюй, пиши, готуй, майструй або створюй щось 15 хвилин.', sv: 'Rita, skriv, laga mat eller skapa något i 15 minuter.', es: 'Dibuja, escribe, cocina o crea algo durante 15 minutos.', de: 'Zeichne, schreibe, koche oder erschaffe etwas 15 Minuten lang.' },
    description: { en: 'Give an idea a little room to grow.', uk: 'Дай своїй ідеї трохи простору.', sv: 'Ge en idé lite utrymme att växa.', es: 'Dale a una idea un poco de espacio para crecer.', de: 'Gib einer Idee etwas Raum zum Wachsen.' },
    photo: 'https://images.pexels.com/photos/4224422/pexels-photo-4224422.jpeg?auto=compress&cs=tinysrgb&w=1200&h=900&dpr=1',
  },
];

const categories = ['All', 'Activity', 'Learning', 'Wellness', 'Lifestyle', 'Creativity'];

export default function ExploreScreen() {
  const { language, theme } = usePreferences();
  const palette = getTheme(theme);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const filtered = useMemo(() => ideas.filter((idea) => {
    const matchesCategory = category === 'All' || idea.category === category;
    const text = (idea.title[language] + ' ' + idea.action[language]).toLowerCase();
    return matchesCategory && text.includes(search.trim().toLowerCase());
  }), [category, search, language]);

  const categoryLabel = (value: string) => {
    const keys: Record<string, string> = {
      All: 'allCategories', Activity: 'categoryActivity', Learning: 'categoryLearning',
      Wellness: 'categoryWellness', Lifestyle: 'categoryLifestyle', Creativity: 'categoryCreativity',
    };
    return t(language, keys[value] || value);
  };

  return (
    <Screen>
      <View style={{ gap: 8 }}>
        <Eyebrow>{t(language, 'exploreEyebrow')}</Eyebrow>
        <Text style={[styles.title, { color: palette.text }]}>{t(language, 'exploreTitle')}</Text>
        <Text style={{ color: palette.muted, fontSize: 14, lineHeight: 21 }}>{t(language, 'exploreSubtitle')}</Text>
      </View>

      <View style={[styles.searchWrap, { backgroundColor: palette.surface, borderColor: palette.border }]}>
        <Ionicons name="search" size={18} color={palette.mutedSoft} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t(language, 'searchIdeas')}
          placeholderTextColor={palette.mutedSoft}
          style={{ flex: 1, color: palette.text, fontSize: 14, paddingVertical: 13 }}
        />
        {search ? <Pressable onPress={() => setSearch('')}><Ionicons name="close-circle" size={18} color={palette.muted} /></Pressable> : null}
      </View>

      <View style={styles.filters}>
        {categories.map((item) => {
          const selected = category === item;
          return (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              style={[styles.filter, { backgroundColor: selected ? palette.accentSoft : palette.surface, borderColor: selected ? palette.accent : palette.border }]}
            >
              <Text style={{ color: selected ? palette.accentText : palette.muted, fontSize: 11, fontWeight: '800' }}>{categoryLabel(item)}</Text>
            </Pressable>
          );
        })}
      </View>

      {filtered.map((idea) => (
        <View key={idea.id} style={[styles.ideaCard, { backgroundColor: palette.surface, borderColor: palette.border }]}>
          <ImageBackground source={{ uri: idea.photo }} imageStyle={{ borderTopLeftRadius: 22, borderTopRightRadius: 22 }} style={styles.photo}>
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,6,14,0.27)', borderTopLeftRadius: 22, borderTopRightRadius: 22 }]} />
            <View style={[styles.durationPill, { backgroundColor: 'rgba(10,8,17,0.72)' }]}>
              <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>{idea.duration} {t(language, 'day')}</Text>
            </View>
          </ImageBackground>
          <View style={{ padding: 17, gap: 8 }}>
            <Text style={{ color: palette.accentText, fontSize: 10, letterSpacing: 1.3, fontWeight: '900' }}>{categoryLabel(idea.category).toUpperCase()}</Text>
            <Text style={{ color: palette.text, fontSize: 20, lineHeight: 25, fontWeight: '900', letterSpacing: -0.5 }}>{idea.title[language]}</Text>
            <Text style={{ color: palette.muted, fontSize: 13, lineHeight: 20 }}>{idea.description[language]}</Text>
            <Pressable
              onPress={() => router.push({
                pathname: '/(tabs)/create',
                params: {
                  title: idea.title[language],
                  action: idea.action[language],
                  description: idea.description[language],
                  category: idea.category,
                  duration: String(idea.duration),
                },
              })}
              style={[styles.useButton, { backgroundColor: palette.accent }]}
            >
              <Text style={{ color: palette.background, fontSize: 13, fontWeight: '900' }}>{t(language, 'useIdea')}</Text>
              <Ionicons name="arrow-up-right" size={17} color={palette.background} />
            </Pressable>
          </View>
        </View>
      ))}

      {filtered.length === 0 && (
        <Card>
          <Text style={{ color: palette.text, fontWeight: '800' }}>{t(language, 'searchNoResults')}</Text>
          <Text style={{ color: palette.muted, fontSize: 13 }}>{t(language, 'searchTryAgain')}</Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 30, lineHeight: 36, fontWeight: '900', letterSpacing: -1.1 },
  searchWrap: { minHeight: 52, borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  filter: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 12, paddingVertical: 9 },
  ideaCard: { borderWidth: 1, borderRadius: 23, overflow: 'hidden' },
  photo: { height: 145, justifyContent: 'flex-start', alignItems: 'flex-end', padding: 13 },
  durationPill: { borderRadius: 99, paddingVertical: 7, paddingHorizontal: 11 },
  useButton: { marginTop: 5, minHeight: 46, borderRadius: 14, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
