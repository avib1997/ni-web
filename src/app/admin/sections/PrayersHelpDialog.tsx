// file: src/app/admin/sections/PrayersHelpDialog.tsx
'use client'

import React from 'react'

type PrayersHelpDialogProps = {
  open: boolean
  onClose: () => void
}

export default function PrayersHelpDialog({ open, onClose }: PrayersHelpDialogProps) {
  if (!open) return null

  return (
    <>
      <div className="prayers-help-backdrop" onClick={onClose} aria-hidden="true" />

      <div className="prayers-help-dialog" role="dialog" aria-modal="true" aria-labelledby="prayers-help-title">
        <header className="prayers-help-header">
          <h2 id="prayers-help-title">הסבר לגבאי – ניהול זמני תפילה</h2>
          <button type="button" className="prayers-help-close" onClick={onClose} aria-label="סגירת חלון הסבר">
            ✕
          </button>
        </header>

        <div className="prayers-help-body">
          {/* 1. מה המסך הזה עושה */}
          <section className="prayers-help-section">
            <h3>1. מה רואים במסך הזה?</h3>

            <ul>
              <li>
                <strong>ימי חול</strong> – שחרית, מנחה, מעריב והודעה כללית.
              </li>
              <li>
                <strong>שבת / חג</strong> – זמנים מפורטים לפי בלוקים: ערב שבת, שחרית, מנחה, מעריב מוצאי שבת, הודעות ועוד.
              </li>
            </ul>
          </section>

          {/* 2. חישוב אוטומטי – איך זה עובד */}
          <section className="prayers-help-section">
            <h3>2. חישוב אוטומטי – איך זה עובד?</h3>
            <p>המערכת מחשבת לבד את הזמנים לשבת הקרובה לפי נתוני מקום:</p>
            <ul>
              <li>המיקום קבוע על נתיבות (קואורדינטות מדויקות).</li>
              <li>
                החישוב מתבסס על <strong>זמני זריחה/שקיעה וסוף זמן קריאת שמע</strong> מאתר זמנים.
              </li>
            </ul>
            <p>המערכת מחשבת באופן הבא:</p>
            <ol>
              <li>
                מוצאת את <strong>שבת הקרובה</strong> ואת יום שישי שלפניה.
              </li>
              <li>
                מושכת זמני <strong>שקיעה</strong> לשישי ולשבת, ואת <strong>סוף זמן קריאת שמע לגר&quot;א</strong> לשבת.
              </li>
              <li>על פי הנתונים האלה המערכת מחשבת את הזמנים הבאים:</li>
            </ol>

            <div className="prayers-help-box">
              <p>
                <strong>שישי – ערב שבת:</strong>
              </p>
              <ul>
                <li>
                  <strong>מנחה ערב שב&quot;ק:</strong> בערך 22 דקות לפני שקיעה (מחושב אוטומטית).
                </li>
                <li>
                  <strong>מעריב ליל שבת:</strong> בערך 33 דקות אחרי שקיעה (מחושב אוטומטית).
                </li>
              </ul>

              <p>
                <strong>שבת עצמה:</strong>
              </p>
              <ul>
                <li>
                  <strong>שחרית שב&quot;ק:</strong> נקבעת בערך <strong>48 דקות לפני סוף זמן קריאת שמע לגר&quot;א</strong>.
                </li>
                <li>
                  <strong>מנחה שב&quot;ק:</strong> שני זמנים (אם יש):
                  <ul>
                    <li>מנחה א׳ – בערך שעה לפני שקיעה.</li>
                    <li>מנחה ב׳ – בערך 33 דקות לפני שקיעה.</li>
                  </ul>
                </li>
                <li>
                  <strong>מעריב מוצאי שבת:</strong> בלוק אחד עם כמה מניינים:
                  <ul>
                    <li>מנין א׳ – בערך 43 דקות אחרי שקיעה.</li>
                    <li>מנין ב׳ – בערך 59 דקות אחרי שקיעה.</li>
                    <li>אם יש עוד מניינים – הגבאי יוסיף ידנית בטקסט.</li>
                  </ul>
                </li>
              </ul>
            </div>

            <p>
              <strong>מתי החישוב קורה?</strong>
              <br />
              ברירת המחדל במערכת היא שחישוב כזה מתבצע באופן קבוע לפי שבת הקרובה. אם הגבאי לוחץ על כפתור האיפוס האדום (למטה במסך), המערכת מחשבת מחדש את זמני שבת/חג{' '}
              <strong>לפי הנתונים האוטומטיים</strong> ומעדכנת את הלוח.
            </p>
          </section>

          {/* 3. איך לשנות ימי חול */}
          <section className="prayers-help-section">
            <h3>3. איך מעדכנים זמני תפילה לימי חול?</h3>
            <p>בחלק העליון של המסך מופיע כרטיס של &quot;ימי חול&quot;:</p>
            <ol>
              <li>
                כתוב בשורת <strong>&quot;שחרית&quot;</strong> את כל המניינים, למשל: <code>06:30 | 08:00</code>.
              </li>
              <li>
                בשורת <strong>&quot;מנחה&quot;</strong> אפשר לכתוב זמן אחד או כמה: <code>13:30 | 14:15</code> וכו&apos;.
              </li>
              <li>
                בשורת <strong>&quot;מעריב&quot;</strong> כותבים את זמנים למעריב בימי חול.
              </li>
              <li>
                בשדה <strong>&quot;הודעה&quot;</strong> אפשר לכתוב טקסט חופשי (למשל: &quot;אין שיעור הערב&quot;).
              </li>
            </ol>
          </section>

          {/* 4. איך לשנות זמני שבת / חג */}
          <section className="prayers-help-section">
            <h3>4. איך מעדכנים זמני שבת / חג?</h3>
            <p>בחלק השני של המסך מופיע כרטיס &quot;שבת / חג&quot; שמורכב מבלוקים:</p>
            <ul>
              <li>
                <strong>בלוק כותרת</strong> – שורה עבה עם שם כללי (למשל: &quot;תפילות שבת פרשת ויצא&quot;).
              </li>
              <li>
                <strong>בלוק תפילה</strong> – שורה של &quot;שם תפילה&quot; + &quot;זמנים&quot;.
              </li>
              <li>
                <strong>בלוק הודעה</strong> – שורה לטקסט חופשי (קידושא, שיעורים, הערות ועוד).
              </li>
            </ul>

            <p>כדי להוסיף בלוק חדש:</p>
            <ol>
              <li>
                לחץ על כפתור <strong>&quot;הוסף כותרת&quot;</strong> כדי ליצור כותרת חדשה.
              </li>
              <li>
                לחץ על <strong>&quot;הוסף תפילה&quot;</strong> כדי להוסיף שורה של תפילה (למשל: &quot;מנחה ערב שב&quot;ק&quot;).
              </li>
              <li>
                לחץ על <strong>&quot;הוסף הודעה&quot;</strong> כדי להוסיף טקסט חופשי (כמו &quot;קידושא גדול אחרי תפילת מוסף&quot;).
              </li>
            </ol>

            <p>בתוך כל בלוק:</p>
            <ul>
              <li>
                בשדה <strong>&quot;תפילה&quot;</strong> כותבים את השם (למשל: &quot;מנחה ערב שב&quot;ק&quot;, &quot;שחרית שב&quot;ק&quot;, &quot;מעריב מוצ&quot;ש&quot;).
              </li>
              <li>
                בשדה <strong>&quot;זמנים&quot;</strong> כותבים:
                <br />
                זמן אחד – <code>08:30</code>
                <br />
                כמה מניינים – <code>17:17 | 17:33 | 17:50</code>
              </li>
              <li>
                המערכת תציג בלוח:
                <br />
                &quot;מנין א&apos;&quot; לזמן הראשון, &quot;מנין ב&apos;&quot; לשני, &quot;מנין ג&apos;&quot; לשלישי וכן הלאה.
              </li>
            </ul>

            <p>כפתורי החיצים הקטנים בצד הימני של כל בלוק:</p>
            <ul>
              <li>החץ העליון – מעלה את הבלוק שורה אחת למעלה.</li>
              <li>החץ התחתון – מוריד את הבלוק שורה אחת למטה.</li>
              <li>כפתור הפח האדום – מוחק את הבלוק לגמרי.</li>
            </ul>
          </section>

          {/* 5. מי שומר ומתי – ענן והצגה בלוח */}
          <section className="prayers-help-section">
            <h3>5. איך השמירה עובדת? מי מנצח – אוטומטי או ידני?</h3>

            <ul>
              <li>
                <strong>שינויים ידניים</strong> (מה שהגבאי כותב בשדות) – הם מה שמופיע בפועל בלוח.
              </li>
              <li>
                החישוב האוטומטי (דרך כפתור האיפוס) <strong>מחליף</strong> את הזמנים של שבת/חג לפי החישוב, עד שהגבאי משנה שוב ידנית.
              </li>
              <li>
                כל מה שקיים בלוח מוצג על פי <strong>הנתונים האחרונים שנשמרו לשרת</strong>.
              </li>
            </ul>
          </section>

          {/* 6. הכפתור האדום – אזהרה */}
          <section className="prayers-help-section prayers-help-section-danger">
            <h3>6. הכפתור האדום – &quot;איפוס כל תפילות שבת/חג לזמנים אוטומטיים בלבד&quot;</h3>
            <p>
              בחלק התחתון של מסך העריכה יש כפתור אדום. זהו כפתור <strong>מסוכן</strong> שמיועד רק למצבים מיוחדים.
            </p>
            <p>מה הכפתור עושה?</p>
            <ul>
              <li>מוחק את כל השינויים הידניים בתפילות שבת/חג.</li>
              <li>מוחק בלוקים מיוחדים שהוספת (כותרות, הודעות, שורות תפילה).</li>
              <li>
                מחשב מחדש אוטומטית:
                <ul>
                  <li>מנחה ערב שבת</li>
                  <li>מעריב ליל שבת</li>
                  <li>שחרית שבת</li>
                  <li>מנחה שבת (א׳, ב׳)</li>
                  <li>מעריב מוצאי שבת (מניינים עיקריים)</li>
                </ul>
              </li>
              <li>שומר מיד לשרת.</li>
            </ul>
            <p>
              <strong>מתי להשתמש?</strong>
            </p>
            <ul>
              <li>רק אם כל הנתונים הסתבכו ורוצים להתחיל מחדש לפי הזמנים האוטומטיים.</li>
              <li>אחרי לחיצה – מומלץ לעבור על הבלוקים ולוודא שהכל תקין.</li>
            </ul>
            <p>
              <strong>אזהרה:</strong> הפעולה אינה &quot;ביטול&quot;. אחרי שלוחצים &quot;אישור&quot;, השינויים הקודמים נמחקים ויש לעדכן מחדש ידנית במידת הצורך.
            </p>
          </section>
        </div>
      </div>

      <style jsx>{`
        .prayers-help-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          z-index: 999;
        }

        .prayers-help-dialog {
          position: fixed;
          inset: 0;
          margin: auto;
          max-width: 900px;
          max-height: 90vh;
          background: radial-gradient(circle at 25% 20%, rgba(120, 20, 50, 0.25), transparent 70%), radial-gradient(circle at 70% 80%, rgba(90, 0, 40, 0.25), transparent 80%),
            linear-gradient(135deg, #20000e, #2b0016, #4a0f2f, #20000e);
          border-radius: 20px;
          border: 1px solid rgba(255, 215, 0, 0.7);
          box-shadow: 0 18px 60px rgba(0, 0, 0, 0.75);
          color: #f9fafb;
          z-index: 1000;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .prayers-help-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 18px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          /* background: linear-gradient(90deg, rgba(11, 99, 255, 0.15), transparent); */
        }

        .prayers-help-header h2 {
          margin: 0;
          font-size: 1.3rem;
          font-weight: 800;
          letter-spacing: 0.03em;
          color: #ffeb99;
        }

        .prayers-help-close {
          border: 0;
          border-radius: 999px;
          width: 32px;
          height: 32px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.4);
          color: #f9fafb;
          cursor: pointer;
        }

        /* .prayers-help-close:hover {
          background: rgba(0, 0, 0, 0.7);
        } */

        .prayers-help-body {
          padding: 14px 18px 18px;
          overflow-y: auto;
          font-size: 0.95rem;
        }

        .prayers-help-section + .prayers-help-section {
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px dashed rgba(255, 255, 255, 0.12);
        }

        .prayers-help-section h3 {
          margin: 0 0 6px;
          font-size: 1.05rem;
          color: #ffe08a;
        }

        .prayers-help-section p {
          margin: 4px 0 6px;
        }

        .prayers-help-section ul,
        .prayers-help-section ol {
          margin: 4px 0 6px 0;
          padding-inline-start: 1.1rem;
        }

        .prayers-help-section li {
          margin-bottom: 3px;
        }

        .prayers-help-box {
          margin: 8px 0;
          padding: 8px 10px;
          border-radius: 10px;
          /* background: rgba(15, 23, 42, 0.9); */
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .prayers-help-section-danger {
          /* background: radial-gradient(circle at top, rgba(178, 34, 34, 0.22), transparent 60%); */
          border-radius: 12px;
          padding: 10px;
          border: 1px solid rgba(255, 99, 71, 0.4);
        }

        code {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace;
          /* background: rgba(15, 23, 42, 0.9); */
          padding: 1px 4px;
          border-radius: 4px;
          font-size: 0.9em;
        }

        @media (max-width: 640px) {
          .prayers-help-dialog {
            max-width: 100vw;
            max-height: 100vh;
            border-radius: 0;
          }

          .prayers-help-header {
            padding-inline: 12px;
          }

          .prayers-help-body {
            padding-inline: 12px;
          }
        }
      `}</style>
    </>
  )
}
