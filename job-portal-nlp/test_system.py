# In your Django/Flask app
from pipeline import NLPPipeline

pipeline = NLPPipeline()

# Process new job posting
def process_job(job_description):
    result = pipeline.preprocessor.preprocess_text(job_description)
    skills = pipeline.extractor.extract_skills(job_description)
    return {'processed': result, 'skills': skills}

# Match resume to jobs
def match_resume(resume_text, job_descriptions):
    # Your matching logic here using the extracted features
    pass

