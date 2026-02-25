"""
Configuration file for Job Portal NLP System
"""

import os

# Project Configuration
PROJECT_NAME = "Job Portal NLP System"
VERSION = "1.0.0"

# Directory Structure
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, 'data')
RAW_DATA_DIR = os.path.join(DATA_DIR, 'raw')
PROCESSED_DATA_DIR = os.path.join(DATA_DIR, 'processed')
MODELS_DIR = os.path.join(BASE_DIR, 'models')
LOGS_DIR = os.path.join(BASE_DIR, 'logs')

# Data Source Paths
JOB_DESCRIPTIONS_PATH = os.path.join(RAW_DATA_DIR, 'job_descriptions.csv')
RESUMES_PATH = os.path.join(RAW_DATA_DIR, 'resumes')
SKILLS_DATASET_PATH = os.path.join(RAW_DATA_DIR, 'skills_dataset.csv')
JOB_TRENDS_PATH = os.path.join(RAW_DATA_DIR, 'job_trends.csv')

# Processed Data Paths
PROCESSED_JOBS_PATH = os.path.join(PROCESSED_DATA_DIR, 'processed_jobs.csv')
PROCESSED_RESUMES_PATH = os.path.join(PROCESSED_DATA_DIR, 'processed_resumes.csv')
EXTRACTED_FEATURES_PATH = os.path.join(PROCESSED_DATA_DIR, 'extracted_features.pkl')

# NLP Configuration
STOPWORDS_LANGUAGES = ['english']
MIN_WORD_LENGTH = 2
MAX_WORD_LENGTH = 50

# Feature Extraction Parameters
TFIDF_MAX_FEATURES = 1000
TFIDF_MIN_DF = 2
TFIDF_MAX_DF = 0.8
NGRAM_RANGE = (1, 2)

# Skill Extraction
SKILL_CATEGORIES = [
    'programming_languages',
    'frameworks',
    'databases',
    'cloud_platforms',
    'soft_skills',
    'tools',
    'methodologies'
]

# Logging Configuration
LOG_LEVEL = 'INFO'
LOG_FORMAT = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'