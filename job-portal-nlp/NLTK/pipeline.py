"""
Main Pipeline - Integrates all modules for complete NLP processing
"""

import pandas as pd
import pickle
import logging
from datetime import datetime
from data_collection import DataCollector
from preprocessing import TextPreprocessor
from feature_extraction import FeatureExtractor
from config import *

logging.basicConfig(
    level=logging.INFO,
    format=LOG_FORMAT,
    handlers=[
        logging.FileHandler(os.path.join(LOGS_DIR, f'pipeline_{datetime.now().strftime("%Y%m%d_%H%M%S")}.log')),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)


class NLPPipeline:
    """
    Complete NLP pipeline for job portal data processing
    """
    
    def __init__(self, use_spacy: bool = True):
        """
        Initialize pipeline components
        
        Args:
            use_spacy (bool): Whether to use spaCy for NLP
        """
        logger.info("Initializing NLP Pipeline...")
        self.collector = DataCollector()
        self.preprocessor = TextPreprocessor(use_spacy=use_spacy)
        self.extractor = FeatureExtractor()
        logger.info("Pipeline initialized successfully!")
    
    def process_job_descriptions(self, save_results: bool = True) -> pd.DataFrame:
        """
        Process job descriptions through complete pipeline
        
        Args:
            save_results (bool): Whether to save processed results
            
        Returns:
            pd.DataFrame: Processed job descriptions
        """
        logger.info("=" * 80)
        logger.info("PROCESSING JOB DESCRIPTIONS")
        logger.info("=" * 80)
        
        # Step 1: Load data
        logger.info("Step 1: Loading job descriptions...")
        jobs_df = self.collector.load_job_descriptions()
        
        # Step 2: Preprocess text
        logger.info("Step 2: Preprocessing text...")
        if 'description' in jobs_df.columns:
            jobs_df = self.preprocessor.preprocess_dataframe(
                jobs_df, 
                text_column='description',
                remove_stopwords=True,
                lemmatize=True
            )
        
        # Step 3: Extract features
        logger.info("Step 3: Extracting features...")
        jobs_df = self.extractor.extract_all_features(jobs_df)
        
        # Step 4: Save results
        if save_results:
            logger.info("Step 4: Saving processed data...")
            output_path = os.path.join(PROCESSED_DATA_DIR, 'processed_jobs.csv')
            jobs_df.to_csv(output_path, index=False)
            logger.info(f"Saved to: {output_path}")
        
        logger.info(f"Processed {len(jobs_df)} job descriptions successfully!")
        return jobs_df
    
    def process_resumes(self, save_results: bool = True) -> pd.DataFrame:
        """
        Process resumes through complete pipeline
        
        Args:
            save_results (bool): Whether to save processed results
            
        Returns:
            pd.DataFrame: Processed resumes
        """
        logger.info("=" * 80)
        logger.info("PROCESSING RESUMES")
        logger.info("=" * 80)
        
        # Step 1: Load data
        logger.info("Step 1: Loading resumes...")
        resumes_df = self.collector.load_resumes()
        
        # Step 2: Preprocess text
        logger.info("Step 2: Preprocessing text...")
        if 'text' in resumes_df.columns:
            resumes_df = self.preprocessor.preprocess_dataframe(
                resumes_df,
                text_column='text',
                remove_stopwords=True,
                lemmatize=True
            )
        
        # Step 3: Extract features
        logger.info("Step 3: Extracting features...")
        resumes_df = self.extractor.extract_all_features(resumes_df)
        
        # Additional resume-specific extraction
        if 'text' in resumes_df.columns:
            resumes_df['education'] = resumes_df['text'].apply(
                self.extractor.extract_education
            )
            resumes_df['contact_info'] = resumes_df['text'].apply(
                self.extractor.extract_contact_info
            )
        
        # Step 4: Save results
        if save_results:
            logger.info("Step 4: Saving processed data...")
            output_path = os.path.join(PROCESSED_DATA_DIR, 'processed_resumes.csv')
            resumes_df.to_csv(output_path, index=False)
            logger.info(f"Saved to: {output_path}")
        
        logger.info(f"Processed {len(resumes_df)} resumes successfully!")
        return resumes_df
    
    def analyze_skills_trends(self) -> pd.DataFrame:
        """
        Analyze skills and job trends
        
        Returns:
            pd.DataFrame: Skills analysis results
        """
        logger.info("=" * 80)
        logger.info("ANALYZING SKILLS AND TRENDS")
        logger.info("=" * 80)
        
        # Load skills and trends data
        skills_df = self.collector.load_skills_dataset()
        trends_df = self.collector.load_job_trends()
        
        # Analyze top skills by category
        logger.info("\nTop Skills by Category:")
        for category in skills_df['category'].unique():
            top_skills = skills_df[skills_df['category'] == category].nlargest(5, 'demand_score')
            logger.info(f"\n{category.upper()}:")
            for _, row in top_skills.iterrows():
                logger.info(f"  - {row['skill_name']}: {row['demand_score']}")
        
        # Analyze job trends
        logger.info("\nJob Trends Summary:")
        logger.info(trends_df.describe())
        
        return skills_df
    
    def generate_report(self) -> dict:
        """
        Generate comprehensive processing report
        
        Returns:
            dict: Report statistics
        """
        logger.info("=" * 80)
        logger.info("GENERATING COMPREHENSIVE REPORT")
        logger.info("=" * 80)
        
        report = {
            'timestamp': datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            'statistics': {}
        }
        
        # Load processed data
        try:
            jobs_df = pd.read_csv(os.path.join(PROCESSED_DATA_DIR, 'processed_jobs.csv'))
            report['statistics']['total_jobs'] = len(jobs_df)
            report['statistics']['avg_job_tokens'] = jobs_df['token_count'].mean() if 'token_count' in jobs_df.columns else 0
        except FileNotFoundError:
            logger.warning("Processed jobs file not found")
            report['statistics']['total_jobs'] = 0
        
        try:
            resumes_df = pd.read_csv(os.path.join(PROCESSED_DATA_DIR, 'processed_resumes.csv'))
            report['statistics']['total_resumes'] = len(resumes_df)
            report['statistics']['avg_resume_tokens'] = resumes_df['token_count'].mean() if 'token_count' in resumes_df.columns else 0
        except FileNotFoundError:
            logger.warning("Processed resumes file not found")
            report['statistics']['total_resumes'] = 0
        
        logger.info("\nPipeline Report:")
        for key, value in report['statistics'].items():
            logger.info(f"  {key}: {value}")
        
        # Save report
        report_path = os.path.join(LOGS_DIR, f'report_{datetime.now().strftime("%Y%m%d_%H%M%S")}.pkl')
        with open(report_path, 'wb') as f:
            pickle.dump(report, f)
        logger.info(f"\nReport saved to: {report_path}")
        
        return report
    
    def run_complete_pipeline(self) -> dict:
        """
        Run the complete pipeline for all data sources
        
        Returns:
            dict: Pipeline results
        """
        logger.info("\n" + "=" * 80)
        logger.info("RUNNING COMPLETE NLP PIPELINE")
        logger.info("=" * 80 + "\n")
        
        results = {}
        
        try:
            # Process job descriptions
            results['jobs'] = self.process_job_descriptions(save_results=True)
            
            # Process resumes
            results['resumes'] = self.process_resumes(save_results=True)
            
            # Analyze skills and trends
            results['skills_analysis'] = self.analyze_skills_trends()
            
            # Generate report
            results['report'] = self.generate_report()
            
            logger.info("\n" + "=" * 80)
            logger.info("PIPELINE COMPLETED SUCCESSFULLY!")
            logger.info("=" * 80 + "\n")
            
        except Exception as e:
            logger.error(f"Pipeline error: {str(e)}", exc_info=True)
            raise
        
        return results


def main():
    """
    Main execution function
    """
    # Initialize and run pipeline
    pipeline = NLPPipeline(use_spacy=False)  # Set to True if spaCy is installed
    
    # Run complete pipeline
    results = pipeline.run_complete_pipeline()
    
    # Display summary
    print("\n" + "=" * 80)
    print("PIPELINE SUMMARY")
    print("=" * 80)
    print(f"Jobs processed: {len(results['jobs'])}")
    print(f"Resumes processed: {len(results['resumes'])}")
    print(f"Skills analyzed: {len(results['skills_analysis'])}")
    print("\nCheck the 'data/processed' directory for output files")
    print("Check the 'logs' directory for detailed logs")
    print("=" * 80)


if __name__ == "__main__":
    main()