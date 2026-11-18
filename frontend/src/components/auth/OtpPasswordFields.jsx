import { Controller } from 'react-hook-form';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Field } from '@/components/common/Field';
import { PasswordRules } from '@/pages/auth/Register';

// Kode OTP 6 digit + password baru + konfirmasi. Dipakai di halaman Lupa password dan dialog Profil.
export function OtpPasswordFields({ form, idPrefix = 'otp' }) {
  const { control, register, watch, formState: { errors } } = form;
  return (
    <>
      <Field label="Kode 6 digit" htmlFor={`${idPrefix}-code`} error={errors.code?.message}>
        <Controller
          name="code"
          control={control}
          render={({ field }) => (
            <InputOTP
              id={`${idPrefix}-code`}
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              inputMode="numeric"
              autoComplete="one-time-code"
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              aria-invalid={!!errors.code}
            >
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot key={i} index={i} aria-invalid={!!errors.code} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          )}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Password baru" htmlFor={`${idPrefix}-new`} error={errors.newPassword?.message}>
          <Input
            id={`${idPrefix}-new`}
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.newPassword}
            {...register('newPassword')}
          />
        </Field>
        <Field label="Konfirmasi password baru" htmlFor={`${idPrefix}-conf`} error={errors.confirm?.message}>
          <Input
            id={`${idPrefix}-conf`}
            type="password"
            autoComplete="new-password"
            aria-invalid={!!errors.confirm}
            {...register('confirm')}
          />
        </Field>
      </div>
      <PasswordRules value={watch('newPassword')} />
    </>
  );
}
