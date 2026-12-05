export const careersPage = {
  slug: 'careers',
  hero: {
    title: 'Join Our Team & Grow With Us',
    paragraphs: [
      'At Leads Grow, we believe great people create great opportunities. We’re always looking for passionate, creative and talented individuals who are ready to learn, take on new challenges and grow with us.',
      'If you’re looking to build your career in marketing, creativity, technology or business development, we’d love to hear from you. Share your details and resume with us, and our team will connect with you when a suitable opportunity is available.',
    ],
  },
  form: {
    title: 'Job Application Form',
    fields: {
      name: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      role: 'Applying For (Job Role)',
      experience: 'Total Work Experience',
      company: 'Current Company',
      resume: 'Upload Resume (PDF/DOC)',
      message: 'Message',
    },
    button: 'Submit Application',
  },
  required: { name: true, email: true, phone: true, role: true, resume: true },
  states: {
    success: 'Thank you. We have received your application.', // TODO(owner): replace with approved copy
    error: 'Something went wrong. Please try again.', // TODO(owner): replace with approved copy
    required: 'This field is required.', // TODO(owner): replace with approved copy
    email: 'Enter a valid email address.', // TODO(owner): replace with approved copy
    phone: 'Enter a valid phone number.', // TODO(owner): replace with approved copy
    fileType: 'Please upload a PDF or DOC file.', // TODO(owner): replace with approved copy
    fileSize: 'File is too large.', // TODO(owner): replace with approved copy
    fileRequired: 'Please upload your resume.', // TODO(owner): replace with approved copy
  },
} as const;
