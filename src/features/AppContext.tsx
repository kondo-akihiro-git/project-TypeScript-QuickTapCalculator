import { getLocales } from 'expo-localization';
import { createContext, ReactNode, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import type { Database } from '../database/database';
import { openDatabase } from '../database/openDatabase';
import { Translate, translator } from '../i18n';
import { suggestCurrency } from '../utils/currencies';
import { Amount } from '../utils/decimal';
import { CustomButtonRecord, deleteButton, listButtons } from './buttons/buttonRepository';
import { ButtonErrors, ButtonInput, saveButton } from './buttons/buttonService';
import { breakdown, calculatorReducer, initialCalculator, total } from './calculator/calculatorLogic';
import type { Entry, Line } from './calculator/calculatorTypes';
import { loadSettings, saveSetting, Settings } from './settings/settingsRepository';

type AppState = {
  settings: Settings;
  t: Translate;
  buttons: CustomButtonRecord[];
  total: Amount;
  canUndo: boolean;
  lines: Line[];
  addEntry(entry: Entry): void;
  undo(): void;
  clear(): void;
  updateSetting<K extends keyof Settings>(key: K, value: Settings[K]): Promise<void>;
  save(input: ButtonInput, id?: string): Promise<ButtonErrors | null>;
  remove(id: string): Promise<void>;
};

const AppContext = createContext<AppState | null>(null);

export function useApp(): AppState {
  const value = useContext(AppContext);
  if (!value) throw new Error('AppProvider is missing');
  return value;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState<{ db: Database; settings: Settings; buttons: CustomButtonRecord[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [calculator, dispatch] = useReducer(calculatorReducer, initialCalculator);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const db = await openDatabase();
      const settings = await loadSettings(db, suggestCurrency(getLocales()[0]));
      const buttons = await listButtons(db);
      if (!cancelled) setLoaded({ db, settings, buttons });
    })().catch((error) => {
      console.error(error);
      if (!cancelled) setFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const db = loaded?.db;

  const value = useMemo<AppState | null>(() => {
    if (!loaded || !db) return null;
    const refresh = async () => {
      const buttons = await listButtons(db);
      setLoaded((current) => current && { ...current, buttons });
    };
    return {
      settings: loaded.settings,
      t: translator(loaded.settings.languageCode),
      buttons: loaded.buttons,
      total: total(calculator),
      canUndo: calculator.history.length > 0,
      lines: breakdown(calculator),
      addEntry: (entry) => dispatch({ type: 'add', entry }),
      undo: () => dispatch({ type: 'undo' }),
      clear: () => dispatch({ type: 'clear' }),
      updateSetting: async (key, next) => {
        setLoaded((current) => current && { ...current, settings: { ...current.settings, [key]: next } });
        await saveSetting(db, key, next);
      },
      save: async (input, id) => {
        const errors = await saveButton(db, input, id);
        if (!errors) await refresh();
        return errors;
      },
      remove: async (id) => {
        await deleteButton(db, id);
        await refresh();
      },
    };
  }, [loaded, db, calculator]);

  if (!value) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        {failed ? <Text>{translator('en')('errorStorage')}</Text> : <ActivityIndicator size="large" />}
      </View>
    );
  }
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
