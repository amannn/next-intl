'use client';

import {useExtracted} from 'next-intl';

export default function ProfileCard() {
  const t = useExtracted();

  return (
    <article className="rounded-md border border-gray-300 p-3">
      <h2 className="font-medium">{t('Profile card')}</h2>
    </article>
  );
}
