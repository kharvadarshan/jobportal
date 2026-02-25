"""
Data Collection Module
Handles collection and loading of job descriptions, resumes, skills, and trends data
"""

import os
import json
import csv
import pandas as pd
import PyPDF2
import docx
from pathlib import Path
from typing import List, Dict, Optional
import logging
from config import *

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class DataCollector:
    """
    Collects and loads data from various sources
    """
    
    def __init__(self):
        """Initialize data collector and create directory structure"""
        self._create_directories()
    
    def _create_directories(self):
        """Create necessary directories if they don't exist"""
        directories = [
            DATA_DIR, RAW_DATA_DIR, PROCESSED_DATA_DIR, 
            MODELS_DIR, LOGS_DIR, RESUMES_PATH
        ]
        for directory in directories:
            os.makedirs(directory, exist_ok=True)
        logger.info("Directory structure created")
    
    def load_job_descriptions(self, file_path: str = None) -> pd.DataFrame:
        """
        Load job descriptions from CSV file
        
        Args:
            file_path (str): Path to CSV file
            
        Returns:
            pd.DataFrame: Job descriptions dataframe
        """
        if file_path is None:
            file_path = JOB_DESCRIPTIONS_PATH
        
        if not os.path.exists(file_path):
            logger.warning(f"Job descriptions file not found: {file_path}")
            return self._create_sample_job_descriptions()
        
        df = pd.read_csv(file_path)
        logger.info(f"Loaded {len(df)} job descriptions")
        return df
    
    def load_skills_dataset(self, file_path: str = None) -> pd.DataFrame:
        """
        Load skills dataset
        
        Args:
            file_path (str): Path to skills dataset
            
        Returns:
            pd.DataFrame: Skills dataframe
        """
        if file_path is None:
            file_path = SKILLS_DATASET_PATH
        
        if not os.path.exists(file_path):
            logger.warning(f"Skills dataset not found: {file_path}")
            return self._create_sample_skills_dataset()
        
        df = pd.read_csv(file_path)
        logger.info(f"Loaded {len(df)} skills")
        return df
    
    def load_job_trends(self, file_path: str = None) -> pd.DataFrame:
        """
        Load industry job trends data
        
        Args:
            file_path (str): Path to trends data
            
        Returns:
            pd.DataFrame: Trends dataframe
        """
        if file_path is None:
            file_path = JOB_TRENDS_PATH
        
        if not os.path.exists(file_path):
            logger.warning(f"Job trends file not found: {file_path}")
            return self._create_sample_job_trends()
        
        df = pd.read_csv(file_path)
        logger.info(f"Loaded job trends data with {len(df)} records")
        return df
    
    def extract_text_from_pdf(self, pdf_path: str) -> str:
        """
        Extract text from PDF file
        
        Args:
            pdf_path (str): Path to PDF file
            
        Returns:
            str: Extracted text
        """
        try:
            with open(pdf_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                text = ""
                for page in pdf_reader.pages:
                    text += page.extract_text()
                return text
        except Exception as e:
            logger.error(f"Error extracting PDF {pdf_path}: {str(e)}")
            return ""
    
    def extract_text_from_docx(self, docx_path: str) -> str:
        """
        Extract text from DOCX file
        
        Args:
            docx_path (str): Path to DOCX file
            
        Returns:
            str: Extracted text
        """
        try:
            doc = docx.Document(docx_path)
            text = "\n".join([paragraph.text for paragraph in doc.paragraphs])
            return text
        except Exception as e:
            logger.error(f"Error extracting DOCX {docx_path}: {str(e)}")
            return ""
    
    def load_resumes(self, directory: str = None) -> pd.DataFrame:
        """
        Load resumes from directory (supports PDF, DOCX, TXT)
        
        Args:
            directory (str): Path to resumes directory
            
        Returns:
            pd.DataFrame: Resumes dataframe
        """
        if directory is None:
            directory = RESUMES_PATH
        
        if not os.path.exists(directory):
            logger.warning(f"Resumes directory not found: {directory}")
            return self._create_sample_resumes()
        
        resumes_data = []
        
        for file_path in Path(directory).glob('*'):
            if file_path.is_file():
                file_ext = file_path.suffix.lower()
                
                if file_ext == '.pdf':
                    text = self.extract_text_from_pdf(str(file_path))
                elif file_ext == '.docx':
                    text = self.extract_text_from_docx(str(file_path))
                elif file_ext == '.txt':
                    with open(file_path, 'r', encoding='utf-8') as f:
                        text = f.read()
                else:
                    continue
                
                resumes_data.append({
                    'filename': file_path.name,
                    'file_path': str(file_path),
                    'text': text,
                    'file_type': file_ext
                })
        
        df = pd.DataFrame(resumes_data)
        logger.info(f"Loaded {len(df)} resumes")
        return df
    
    def _create_sample_job_descriptions(self) -> pd.DataFrame:
        """Create sample job descriptions for testing"""
        sample_data = [
            {
                'job_id': 'JD001',
                'title': 'Senior Python Developer',
                'company': 'Tech Corp',
                'description': 'Looking for experienced Python developer with Django expertise. 5+ years required. Must know AWS, Docker, Kubernetes.',
                'requirements': 'Python, Django, REST APIs, AWS, Docker, Kubernetes, PostgreSQL',
                'location': 'Remote',
                'salary_range': '100k-150k'
            },
            {
                'job_id': 'JD002',
                'title': 'Data Scientist',
                'company': 'Analytics Inc',
                'description': 'Seeking data scientist with ML expertise. Must have Python, TensorFlow, PyTorch experience.',
                'requirements': 'Python, Machine Learning, TensorFlow, PyTorch, SQL, Statistics, Data Visualization',
                'location': 'New York',
                'salary_range': '120k-180k'
            },
            {
                'job_id': 'JD003',
                'title': 'Full Stack Developer',
                'company': 'WebDev Solutions',
                'description': 'Full stack developer needed. React, Node.js, MongoDB experience required.',
                'requirements': 'JavaScript, React, Node.js, MongoDB, Express.js, HTML, CSS',
                'location': 'San Francisco',
                'salary_range': '90k-140k'
            }
        ]
        
        df = pd.DataFrame(sample_data)
        df.to_csv(JOB_DESCRIPTIONS_PATH, index=False)
        logger.info("Created sample job descriptions")
        return df
    
    def _create_sample_skills_dataset(self) -> pd.DataFrame:
        """Create sample skills dataset"""
        skills_data = {
            'skill_name': [
                'Python', 'Java', 'JavaScript', 'React', 'Django', 'Flask',
                'Machine Learning', 'Deep Learning', 'AWS', 'Docker', 'Kubernetes',
                'SQL', 'MongoDB', 'PostgreSQL', 'Git', 'Agile', 'Scrum'
            ],
            'category': [
                'programming_languages', 'programming_languages', 'programming_languages',
                'frameworks', 'frameworks', 'frameworks', 'methodologies', 'methodologies',
                'cloud_platforms', 'tools', 'tools', 'databases', 'databases', 
                'databases', 'tools', 'methodologies', 'methodologies'
            ],
            'demand_score': [95, 85, 90, 88, 75, 70, 92, 88, 93, 87, 85, 90, 75, 80, 95, 85, 80]
        }
        
        df = pd.DataFrame(skills_data)
        df.to_csv(SKILLS_DATASET_PATH, index=False)
        logger.info("Created sample skills dataset")
        return df
    
    def _create_sample_job_trends(self) -> pd.DataFrame:
        """Create sample job trends data"""
        trends_data = {
            'month': ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06'],
            'job_category': ['Software Development', 'Data Science', 'DevOps', 
                           'Software Development', 'Data Science', 'DevOps'],
            'job_postings': [1500, 800, 600, 1600, 850, 650],
            'avg_salary': [110000, 125000, 115000, 112000, 128000, 118000],
            'top_skills': [
                'Python,Java,JavaScript', 'Python,ML,Statistics', 'Docker,Kubernetes,AWS',
                'Python,React,Node.js', 'Python,TensorFlow,SQL', 'Jenkins,AWS,Terraform'
            ]
        }
        
        df = pd.DataFrame(trends_data)
        df.to_csv(JOB_TRENDS_PATH, index=False)
        logger.info("Created sample job trends data")
        return df
    
    def _create_sample_resumes(self) -> pd.DataFrame:
        """Create sample resumes for testing"""
        sample_resumes = [
            {
                'filename': 'resume_001.txt',
                'file_path': os.path.join(RESUMES_PATH, 'resume_001.txt'),
                'text': """
                John Doe
                Senior Software Engineer
                
                Experience:
                - 6 years of Python development
                - Expert in Django and Flask frameworks
                - AWS and Docker deployment experience
                - Led team of 5 developers
                
                Skills: Python, Django, Flask, AWS, Docker, PostgreSQL, Git
                
                Education: BS Computer Science
                """,
                'file_type': '.txt'
            },
            {
                'filename': 'resume_002.txt',
                'file_path': os.path.join(RESUMES_PATH, 'resume_002.txt'),
                'text': """
                Jane Smith
                Data Scientist
                
                Experience:
                - 4 years in machine learning and analytics
                - Built predictive models using TensorFlow and PyTorch
                - Experience with large-scale data processing
                
                Skills: Python, Machine Learning, TensorFlow, PyTorch, SQL, Pandas, NumPy
                
                Education: MS Data Science
                """,
                'file_type': '.txt'
            }
        ]
        
        df = pd.DataFrame(sample_resumes)
        logger.info("Created sample resumes")
        return df


if __name__ == "__main__":
    # Example usage
    collector = DataCollector()
    
    # Load all data sources
    jobs_df = collector.load_job_descriptions()
    print(f"\nJob Descriptions: {len(jobs_df)} records")
    print(jobs_df.head())
    
    skills_df = collector.load_skills_dataset()
    print(f"\nSkills Dataset: {len(skills_df)} records")
    print(skills_df.head())
    
    trends_df = collector.load_job_trends()
    print(f"\nJob Trends: {len(trends_df)} records")
    print(trends_df.head())
    
    resumes_df = collector.load_resumes()
    print(f"\nResumes: {len(resumes_df)} records")
    print(resumes_df.head())