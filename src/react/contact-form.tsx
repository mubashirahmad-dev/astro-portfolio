import { useState } from 'react';

type Field = 'name' | 'email' | 'subject' | 'message';

interface FormState {
	name: string;
	email: string;
	subject: string;
	message: string;
}

interface Errors {
	name?: string;
	email?: string;
	subject?: string;
	message?: string;
}

type Status = 'idle' | 'submitted';

function validate(values: FormState): Errors {
	const errors: Errors = {};

	if (!values.name.trim()) {
		errors.name = 'Name is required.';
	}

	if (!values.email.trim()) {
		errors.email = 'Email is required.';
	} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
		errors.email = 'Enter a valid email address.';
	}

	if (!values.subject.trim()) {
		errors.subject = 'Subject is required.';
	}

	if (!values.message.trim()) {
		errors.message = 'Message is required.';
	} else if (values.message.trim().length < 20) {
		errors.message = 'Message must be at least 20 characters.';
	}

	return errors;
}

export default function ContactForm() {
	const [values, setValues] = useState<FormState>({
		name: '',
		email: '',
		subject: '',
		message: '',
	});

	const [errors, setErrors] = useState<Errors>({});
	const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
	const [status, setStatus] = useState<Status>('idle');

	function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
		const { name, value } = e.target;
		setValues((prev) => ({ ...prev, [name]: value }));

		// Clear error as user types if field was already touched
		if (touched[name as Field]) {
			const newErrors = validate({ ...values, [name]: value });
			setErrors((prev) => ({ ...prev, [name]: newErrors[name as Field] }));
		}
	}

	function handleBlur(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
		const { name } = e.target;
		setTouched((prev) => ({ ...prev, [name]: true }));
		const newErrors = validate(values);
		setErrors((prev) => ({ ...prev, [name]: newErrors[name as Field] }));
	}

	function handleSubmit(e: React.FormEvent) {
		e.preventDefault();

		// Mark all fields as touched
		setTouched({ name: true, email: true, subject: true, message: true });

		const validationErrors = validate(values);
		setErrors(validationErrors);

		if (Object.keys(validationErrors).length > 0) return;

		console.log('Contact form submission:', {
			...values,
			timestamp: new Date().toISOString(),
		});

		setStatus('submitted');
	}

	function handleReset() {
		setValues({ name: '', email: '', subject: '', message: '' });
		setErrors({});
		setTouched({});
		setStatus('idle');
	}

	if (status === 'submitted') {
		return (
			<div className="cf-success">
				<div className="cf-success-icon" aria-hidden="true">
					✓
				</div>
				<h3 className="cf-success-title">Message sent.</h3>
				<p className="cf-success-body">
					Thanks for reaching out, {values.name.split(' ')[0]}. I'll get back to you soon.
				</p>
				<button className="cf-reset" onClick={handleReset}>
					Send another
				</button>
			</div>
		);
	}

	return (
		<form className="cf-form" onSubmit={handleSubmit} noValidate>
			<div className="cf-row">
				{/* Name */}
				<div className={`cf-field ${touched.name && errors.name ? 'cf-field--error' : ''}`}>
					<label className="cf-label" htmlFor="cf-name">
						Name
					</label>
					<input
						id="cf-name"
						className="cf-input"
						type="text"
						name="name"
						value={values.name}
						onChange={handleChange}
						onBlur={handleBlur}
						autoComplete="name"
						placeholder="Your full name"
					/>
					{touched.name && errors.name && (
						<span className="cf-error" role="alert">
							{errors.name}
						</span>
					)}
				</div>

				{/* Email */}
				<div className={`cf-field ${touched.email && errors.email ? 'cf-field--error' : ''}`}>
					<label className="cf-label" htmlFor="cf-email">
						Email
					</label>
					<input
						id="cf-email"
						className="cf-input"
						type="email"
						name="email"
						value={values.email}
						onChange={handleChange}
						onBlur={handleBlur}
						autoComplete="email"
						placeholder="you@example.com"
					/>
					{touched.email && errors.email && (
						<span className="cf-error" role="alert">
							{errors.email}
						</span>
					)}
				</div>
			</div>

			{/* Subject */}
			<div className={`cf-field ${touched.subject && errors.subject ? 'cf-field--error' : ''}`}>
				<label className="cf-label" htmlFor="cf-subject">
					Subject
				</label>
				<input
					id="cf-subject"
					className="cf-input"
					type="text"
					name="subject"
					value={values.subject}
					onChange={handleChange}
					onBlur={handleBlur}
					placeholder="What's this about?"
				/>
				{touched.subject && errors.subject && (
					<span className="cf-error" role="alert">
						{errors.subject}
					</span>
				)}
			</div>

			{/* Message */}
			<div className={`cf-field ${touched.message && errors.message ? 'cf-field--error' : ''}`}>
				<label className="cf-label" htmlFor="cf-message">
					Message
				</label>
				<textarea
					id="cf-message"
					className="cf-input cf-textarea"
					name="message"
					value={values.message}
					onChange={handleChange}
					onBlur={handleBlur}
					rows={6}
					placeholder="Tell me about your project or just say hello…"
				/>
				{touched.message && errors.message && (
					<span className="cf-error" role="alert">
						{errors.message}
					</span>
				)}
			</div>

			<button className="cf-submit" type="submit">
				Send Message
			</button>
		</form>
	);
}
